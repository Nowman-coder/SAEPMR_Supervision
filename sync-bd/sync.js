import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

// ============================================
// CONFIGURATION
// ============================================
const TABLES_A_SYNCHRONISER = [
  'profiles',
  'voyages',
  'voyage_segments',
  'reservations'
];

const INTERVALLE_SYNC_SECONDES = 10;

// ============================================
// CONFIGURATION DES COLONNES PAR TABLE
// ============================================
const COLONNES_A_SYNCHRONISER = {
  'default': '*',
  'reservations': 'id, user_id, voyage_id, traveler_profile, needs, created_at, updated_at',
};

function getColonnesPourTable(nomTable) {
  return COLONNES_A_SYNCHRONISER[nomTable] || COLONNES_A_SYNCHRONISER['default'];
}

// ============================================
// INITIALISATION DES CLIENTS
// ============================================
console.log('Démarrage du service de synchronisation Flexitrip → Supervision');

const flexitrip = createClient(
  process.env.FLEXITRIP_URL,
  process.env.FLEXITRIP_SERVICE_KEY
);

const supervision = createClient(
  process.env.SUPERVISION_URL,
  process.env.SUPERVISION_SERVICE_KEY
);

// ============================================
// RATTRAPAGE INITIAL DES PROFILES
// ============================================
async function rattraperProfiles() {
  console.log('\nRATTRAPAGE : Synchronisation de TOUS les profiles...');
  
  await supervision
    .from('sync_state')
    .upsert({
      table_name: 'profiles',
      last_synced_at: '1970-01-01T00:00:00Z'
    }, {
      onConflict: 'table_name'
    });
  
  const { data: profiles, error } = await flexitrip
    .from('profiles')
    .select('*');
  
  if (error) {
    console.error('Erreur lecture profiles:', error);
    return false;
  }
  
  console.log(`${profiles.length} profiles trouvés dans Flexitrip`);
  
  const { error: upsertError } = await supervision
    .from('profiles')
    .upsert(profiles, {
      onConflict: 'user_id',  
      ignoreDuplicates: false
    });
  
  if (upsertError) {
    console.error('Erreur insertion profiles:', upsertError);
    return false;
  }
  
  console.log(`${profiles.length} profiles synchronisés dans Supervision`);
  
  const maintenant = new Date().toISOString();
  await supervision
    .from('sync_state')
    .upsert({
      table_name: 'profiles',
      last_synced_at: maintenant
    }, {
      onConflict: 'table_name'
    });
  
  console.log(`Date sync profiles mise à jour: ${maintenant}`);
  return true;
}

// ============================================
// RATTRAPAGE DE TOUTES LES TABLES
// ============================================
async function rattraperToutesLesTables() {
  console.log('\nRATTRAPAGE GÉNÉRAL : Synchronisation de TOUTES les données...');
  
  for (const table of TABLES_A_SYNCHRONISER) {
    await supervision
      .from('sync_state')
      .upsert({
        table_name: table,
        last_synced_at: '1970-01-01T00:00:00Z'
      }, {
        onConflict: 'table_name'
      });
    console.log(`   ${table} forcé à 1970`);
  }
  
  console.log('\n   Premier cycle de rattrapage...');
  await synchroniserTout();
  
  console.log('Rattrapage général terminé !\n');
}

// ============================================
// INITIALISATION DE sync_state
// ============================================
async function initialiserSyncState() {
  console.log('\nVérification de la table sync_state...');
  
  const { error } = await supervision
    .from('sync_state')
    .select('table_name')
    .limit(1);
  
  if (error && error.code === '42P01') {
    console.error('La table sync_state n\'existe pas dans Supervision !');
    console.error('   Exécute ce SQL dans Supervision :');
    console.error(`
      CREATE TABLE sync_state (
        table_name TEXT PRIMARY KEY,
        last_synced_at TIMESTAMPTZ DEFAULT NOW()
      );
      
      INSERT INTO sync_state (table_name, last_synced_at) VALUES
        ('profiles', NOW()),
        ('voyages', NOW()),
        ('voyage_segments', NOW()),
        ('reservations', NOW());
    `);
    process.exit(1);
  }
  
  for (const table of TABLES_A_SYNCHRONISER) {
    await supervision
      .from('sync_state')
      .upsert({
        table_name: table,
        last_synced_at: new Date().toISOString()
      }, {
        onConflict: 'table_name'
      });
  }
  
  console.log('Table sync_state prête');
}

// ============================================
// FONCTION DE SYNCHRONISATION POUR UNE TABLE
// ============================================
async function synchroniserTable(nomTable) {
  console.log(`[${new Date().toISOString()}] Synchronisation de "${nomTable}"...`);
  
  try {
    const { data: etat, error: erreurLecture } = await supervision
      .from('sync_state')
      .select('last_synced_at')
      .eq('table_name', nomTable)
      .maybeSingle();

    if (erreurLecture) {
      console.error(`Erreur lecture sync_state pour ${nomTable}:`, erreurLecture);
      return;
    }

    const lastSync = etat?.last_synced_at || '1970-01-01T00:00:00Z';
    console.log(`   Dernier sync: ${lastSync}`);

    const colonnes = getColonnesPourTable(nomTable);
    const { data: enregistrements, error: erreurSelect } = await flexitrip
      .from(nomTable)
      .select(colonnes)
      .gt('updated_at', lastSync);

    if (erreurSelect) {
      console.error(`Erreur lecture ${nomTable} depuis Flexitrip:`, erreurSelect);
      return;
    }

    if (!enregistrements || enregistrements.length === 0) {
      console.log(`   Aucune nouvelle donnée pour ${nomTable}`);
      return;
    }

    console.log(`   ${enregistrements.length} enregistrement(s) à synchroniser`);

    let conflitKey = 'id';  // Par défaut pour toutes les tables
    if (nomTable === 'profiles') {
      conflitKey = 'user_id';  // Uniquement pour profiles
    }

    const { error: erreurUpsert } = await supervision
      .from(nomTable)
      .upsert(enregistrements, {
        onConflict: conflitKey,  
        ignoreDuplicates: false
      });

    if (erreurUpsert) {
      console.error(`Erreur upsert ${nomTable} vers Supervision:`, erreurUpsert);
      
      if (erreurUpsert.code === '23503' && nomTable === 'reservations') {
        console.error('   ASTUCE: Des profiles sont manquants dans Supervision !');
        console.error('   Relance le script avec RATTRAPAGE PROFILES activé');
      }
      return;
    }

    const maintenant = new Date().toISOString();
    const { error: erreurUpdate } = await supervision
      .from('sync_state')
      .upsert({
        table_name: nomTable,
        last_synced_at: maintenant
      }, {
        onConflict: 'table_name'
      });

    if (erreurUpdate) {
      console.error(`Erreur mise à jour sync_state pour ${nomTable}:`, erreurUpdate);
      return;
    }

    console.log(`[${maintenant}] ${nomTable} synchronisée (${enregistrements.length} lignes)`);

  } catch (error) {
    console.error(`Erreur inattendue pour ${nomTable}:`, error);
  }
}

// ============================================
// FONCTION PRINCIPALE
// ============================================
async function synchroniserTout() {
  console.log(`\n${new Date().toISOString()} - DÉBUT CYCLE DE SYNCHRONISATION`);
  
  for (const table of TABLES_A_SYNCHRONISER) {
    await synchroniserTable(table);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log(`${new Date().toISOString()} - FIN CYCLE DE SYNCHRONISATION\n`);
}

// ============================================
// VÉRIFICATION DES CHAMPS updated_at
// ============================================
async function verifierUpdatedAt() {
  console.log('Vérification de la présence de updated_at sur les tables source...');
  
  for (const table of TABLES_A_SYNCHRONISER) {
    try {
      const { error } = await flexitrip
        .from(table)
        .select('updated_at')
        .limit(1);
      
      if (error && error.message.includes('column "updated_at" does not exist')) {
        console.error(`La table ${table} n'a PAS de colonne updated_at !`);
        console.error(`   Exécute ce SQL sur Flexitrip :`);
        console.error(`
          ALTER TABLE ${table} ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
        `);
        process.exit(1);
      }
    } catch (e) {
      // Ignorer
    }
  }
  console.log('Colonnes updated_at présentes');
}

// ============================================
// DÉMARRAGE
// ============================================
async function demarrer() {
  console.log('Script de synchronisation Flexitrip → Supervision');
  console.log('Tables à synchroniser:', TABLES_A_SYNCHRONISER.join(' → '));
  console.log(`Intervalle: ${INTERVALLE_SYNC_SECONDES} secondes`);
  
  try {
    await initialiserSyncState();
    await verifierUpdatedAt();
    
    // Rattrapage des profiles (nécessaire une fois)
    await rattraperProfiles();
    
    // Premier cycle
    console.log('\nPremier cycle de synchronisation...');
    await synchroniserTout();
    
    // Cycles périodiques
    console.log(`Prochain cycle dans ${INTERVALLE_SYNC_SECONDES} secondes...`);
    setInterval(synchroniserTout, INTERVALLE_SYNC_SECONDES * 1000);
    
  } catch (error) {
    console.error('Erreur au démarrage:', error);
    process.exit(1);
  }
}

// Démarrer
demarrer();

// Gestion propre de l'arrêt
process.on('SIGINT', () => {
  console.log('\nArrêt du service de synchronisation');
  process.exit(0);
});