'use client';

import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import Container from '@mui/material/Container';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Badge from '@mui/material/Badge';
import NotificationsIcon from '@mui/icons-material/Notifications';
import Chip from '@mui/material/Chip'; // Added Chip for Role display

import { useAuth } from '@/components/AuthProvider'; // Real Auth hook

const pages = [
    { label: 'Réserver', href: '/#reserve' },
    { label: 'Bagages', href: '#' }, // Dynamic link logic might be needed
    { label: 'Mon trajet', href: '/voyage/demo-uuid' }, // Placeholder, logic can update this
    { label: 'Wallet & QR', href: '/wallet' },
    { label: 'Espace Agent', href: '/agent/dashboard' }
];

function Navbar() {
    const { user, profile, signOut, role } = useAuth(); // Use auth
    const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const pathname = usePathname();
    const router = useRouter();

    const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElUser(event.currentTarget);
    };
    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const handleLogout = async () => {
        handleCloseUserMenu();
        await signOut();
        router.push('/');
    };

    const toggleDrawer = (newOpen: boolean) => () => {
        setMobileOpen(newOpen);
    };

    const isActive = (href: string) => pathname === href || (href !== '#' && pathname.startsWith(href) && href !== '/');

    const DrawerList = (
        <Box sx={{ width: 250 }} role="presentation" onClick={toggleDrawer(false)}>
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                <img src="/assets/IconFlexi.png" alt="Logo" style={{ width: 32, height: 32 }} />
                <Typography variant="h6" fontWeight="bold">FlexiTrip</Typography>
            </Box>
            <List>
                {pages.map((page) => (
                    <ListItem key={page.label} disablePadding>
                        <ListItemButton component={Link} href={page.href}>
                            <ListItemText primary={page.label} sx={{ color: isActive(page.href) ? 'primary.main' : 'text.primary' }} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Box>
    );

    return (
        <>
            <AppBar position="sticky">
                <Container maxWidth="xl">
                    <Toolbar disableGutters sx={{ height: 72 }}>

                        {/* LOGO DESKTOP */}
                        <Box component={Link} href="/" sx={{ display: { xs: 'none', md: 'flex' }, mr: 1, alignItems: 'center', gap: 1.5, textDecoration: 'none' }}>
                            <img src="/assets/IconFlexi.png" alt="Logo" style={{ width: 36, height: 36 }} />
                            <Typography
                                variant="h5"
                                noWrap
                                sx={{
                                    mr: 2,
                                    display: { xs: 'none', md: 'flex' },
                                    fontWeight: 800,
                                    color: 'primary.main',
                                    letterSpacing: '-.02em',
                                }}
                            >
                                FlexiTrip
                            </Typography>
                        </Box>

                        {/* MOBILE MENU ICON */}
                        <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
                            <IconButton
                                size="large"
                                aria-label="menu"
                                onClick={toggleDrawer(true)}
                                color="inherit"
                            >
                                <MenuIcon />
                            </IconButton>
                        </Box>

                        {/* LOGO MOBILE */}
                        <Box sx={{ display: { xs: 'flex', md: 'none' }, flexGrow: 1, alignItems: 'center', gap: 1 }}>
                            <img src="/assets/IconFlexi.png" alt="Logo" style={{ width: 32, height: 32 }} />
                            <Typography
                                variant="h5"
                                noWrap
                                href="/"
                                component={Link}
                                sx={{
                                    mr: 2,
                                    display: { xs: 'flex', md: 'none' },
                                    flexGrow: 1,
                                    fontWeight: 700,
                                    color: 'primary.main',
                                    textDecoration: 'none',
                                }}
                            >
                                FlexiTrip
                            </Typography>
                        </Box>

                        {/* DESKTOP MENU */}
                        <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' }, justifyContent: 'center', gap: 1 }}>
                            {pages.map((page) => (
                                <Button
                                    key={page.label}
                                    component={Link}
                                    href={page.href}
                                    sx={{
                                        my: 2,
                                        color: isActive(page.href) ? 'primary.main' : 'text.primary',
                                        fontWeight: isActive(page.href) ? 700 : 500,
                                        display: 'block',
                                        px: 2,
                                        '&:hover': { bgcolor: 'action.hover', color: 'primary.main' }
                                    }}
                                >
                                    {page.label}
                                </Button>
                            ))}
                        </Box>

                        {/* USER SETTINGS */}
                        <Box sx={{ flexGrow: 0, display: 'flex', alignItems: 'center', gap: 2 }}>
                            {!user ? (
                                <>
                                    <Button component={Link} href="/auth/login" variant="outlined" color="inherit" sx={{ borderRadius: 2 }}>Connexion</Button>
                                    <Button component={Link} href="/auth/signup" variant="contained" color="primary" sx={{ borderRadius: 2 }}>Inscription</Button>
                                </>
                            ) : (
                                <>
                                    <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1, mr: 1 }}>
                                        <IconButton size="small">
                                            <Badge badgeContent={0} color="error">
                                                <NotificationsIcon color="action" />
                                            </Badge>
                                        </IconButton>
                                        <Box textAlign="right" mr={1}>
                                            <Typography variant="subtitle2" fontWeight="bold" lineHeight={1.2}>
                                                {profile?.full_name || user.email}
                                            </Typography>
                                            <Box display="flex" justifyContent="flex-end">
                                                {role && <Chip label={role} size="small" color="secondary" sx={{ height: 20, fontSize: '0.65rem' }} />}
                                            </Box>
                                        </Box>
                                    </Box>

                                    <Tooltip title="Ouvrir les paramètres">
                                        <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                                            <Avatar alt={profile?.full_name || 'User'} src="/assets/avatar-placeholder.jpg" sx={{ bgcolor: 'secondary.main' }}>
                                                {(profile?.full_name || user.email || 'U')[0].toUpperCase()}
                                            </Avatar>
                                        </IconButton>
                                    </Tooltip>

                                    <Menu
                                        sx={{ mt: '45px' }}
                                        id="menu-appbar"
                                        anchorEl={anchorElUser}
                                        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                                        keepMounted
                                        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                                        open={Boolean(anchorElUser)}
                                        onClose={handleCloseUserMenu}
                                    >
                                        <MenuItem component={Link} href="/profile" onClick={handleCloseUserMenu}>
                                            <Typography textAlign="center">Mon Profil</Typography>
                                        </MenuItem>
                                        <MenuItem onClick={handleLogout}>
                                            <Typography textAlign="center">Déconnexion</Typography>
                                        </MenuItem>
                                    </Menu>
                                </>
                            )}

                            {/* Language placeholder */}
                            <Button variant="text" size="small" sx={{ minWidth: 0, color: 'text.secondary', display: { xs: 'none', lg: 'block' } }}>FR</Button>
                        </Box>
                    </Toolbar>
                </Container>
            </AppBar>

            <Drawer open={mobileOpen} onClose={toggleDrawer(false)}>
                {DrawerList}
            </Drawer>
        </>
    );
}
export default Navbar;
