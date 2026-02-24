import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import config from "../config";

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
  Badge,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import NotificationsIcon from "@mui/icons-material/Notifications";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [username, setUsername] = useState(localStorage.getItem("username"));
  const [anchorEl, setAnchorEl] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [profile, setProfile] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Re-check token, role & username whenever route changes
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    setToken(storedToken);
    setRole(localStorage.getItem("role"));
    setUsername(localStorage.getItem("username"));
    if (storedToken) {
      fetchUnreadCount();
      fetchProfile();
    }
  }, [location]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${config.API_URL}/profile/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
      }
    } catch (err) {
      console.error("Failed to fetch profile in navbar", err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await fetch(`${config.API_URL}/notifications/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.ok) {
        const data = await res.json();
        const unread = data.filter(n => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error("Failed to fetch unread count", err);
    }
  };

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const handleOpenUserMenu = (event) => setAnchorEl(event.currentTarget);
  const handleCloseUserMenu = () => setAnchorEl(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");
    setToken(null);
    setRole(null);
    setUsername(null);
    handleCloseUserMenu();
    closeMenu();
    navigate("/login");
  };

  // ✅ Dashboard labeling logic
  const getDashboardData = () => {
    if (role === "ADMIN") return { label: "Admin Panel", path: "/admin" };
    if (role === "STAFF") return { label: "Staff Portal", path: "/staff" };
    return { label: "My Dashboard", path: "/user" };
  };

  const dash = getDashboardData();

  const menuItems = [
    { label: "Home", path: (role === "ADMIN" || role === "STAFF") ? dash.path : "/" },
    { label: "Programs", path: "/programs" },
    { label: "Classes", path: "/classes" },
    ...(role !== "ADMIN" && role !== "STAFF" ? [{ label: "Contact", path: "/contact" }] : [])
  ];

  const isActive = (path) => location.pathname === path;

  const navLinkStyle = (path) => ({
    color: isActive(path) ? "#ff6b35" : "#fff",
    fontWeight: isActive(path) ? "700" : "500",
    textTransform: "none",
    fontSize: "15px",
    transition: "all 0.3s ease",
    "&:hover": {
      color: "#ff6b35",
      backgroundColor: "transparent",
      transform: "translateY(-2px)"
    }
  });

  return (
    <>
      <AppBar
        position="sticky"
        sx={{
          background: "rgba(26, 26, 26, 0.8)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
          boxShadow: "none"
        }}
      >
        <Toolbar sx={{ display: "flex", justifyContent: "space-between", py: 1 }}>

          {/* Logo */}
          <Typography
            variant="h6"
            component={Link}
            to={(role === "ADMIN" || role === "STAFF") ? dash.path : "/"}
            sx={{
              textDecoration: "none",
              color: "#fff",
              fontWeight: "900",
              fontFamily: "'Outfit', sans-serif",
              fontSize: "26px",
              letterSpacing: "-1px",
              display: "flex",
              alignItems: "center"
            }}
          >
            GYMOS<span style={{ color: "#ff6b35" }}>.</span>
          </Typography>

          {/* Desktop Menu */}
          <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center", gap: 1 }}>
            {menuItems.map(item => (
              <Button
                key={item.label}
                component={Link}
                to={item.path}
                sx={navLinkStyle(item.path)}
              >
                {item.label}
              </Button>
            ))}

            {token && role !== "ADMIN" && role !== "STAFF" && (
              <Button
                component={Link}
                to={dash.path}
                sx={navLinkStyle(dash.path)}
              >
                {dash.label}
              </Button>
            )}

            <Box sx={{ ml: 2, height: "24px", width: "1px", backgroundColor: "rgba(255,255,255,0.2)", mx: 2 }} />

            {token ? (
              <>
                {/* Notification Bell */}
                {role !== "ADMIN" && (
                  <Tooltip title="Notifications">
                    <IconButton
                      component={Link}
                      to="/notifications"
                      sx={{
                        color: isActive("/notifications") ? "#ff6b35" : "#fff",
                        mr: 1,
                        transition: "all 0.3s ease",
                        "&:hover": { color: "#ff6b35", transform: "scale(1.1)" }
                      }}
                    >
                      <Badge badgeContent={unreadCount} color="error" overlap="circular">
                        <NotificationsIcon />
                      </Badge>
                    </IconButton>
                  </Tooltip>
                )}

                {/* User Avatar & Dropdown */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                    <Avatar
                      src={profile?.profile_picture ? (profile.profile_picture.startsWith('http') ? profile.profile_picture : `${config.BASE_URL}${profile.profile_picture}`) : undefined}
                      sx={{
                        width: 38,
                        height: 38,
                        bgcolor: "#ff6b35",
                        fontSize: "16px",
                        fontWeight: 700,
                        border: "2px solid rgba(255,255,255,0.1)",
                        transition: "all 0.3s ease",
                        "&:hover": { transform: "scale(1.05)", borderColor: "#ff6b35" }
                      }}
                    >
                      {!profile?.profile_picture && (username || "U").charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>

                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleCloseUserMenu}
                    PaperProps={{
                      sx: {
                        mt: 1.5,
                        minWidth: 180,
                        background: "#1a1a1a",
                        color: "#fff",
                        border: "1px solid rgba(255,255,255,0.1)",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
                        "& .MuiMenuItem-root": {
                          py: 1.2,
                          px: 2,
                          fontSize: "14px",
                          fontWeight: 500,
                          "&:hover": { bgcolor: "rgba(255,255,255,0.05)" }
                        }
                      }
                    }}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    <Box sx={{ px: 2, py: 1.5 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>{username}</Typography>
                      <Typography sx={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>{role}</Typography>
                    </Box>
                    <Divider sx={{ bgcolor: "rgba(255,255,255,0.1)" }} />
                    <MenuItem onClick={() => { handleCloseUserMenu(); navigate("/profile"); }}>
                      <ListItemIcon><AccountBoxIcon sx={{ color: "#ff6b35", fontSize: 20 }} /></ListItemIcon>
                      My Profile
                    </MenuItem>
                    <MenuItem onClick={handleLogout} sx={{ color: "#ff4d4d" }}>
                      <ListItemIcon><LogoutIcon sx={{ color: "#ff4d4d", fontSize: 20 }} /></ListItemIcon>
                      Logout
                    </MenuItem>
                  </Menu>
                </Box>
              </>
            ) : (
              <Button
                component={Link}
                to="/login"
                variant="contained"
                sx={{
                  background: "#ff6b35",
                  color: "#fff",
                  fontWeight: "600",
                  px: 3,
                  "&:hover": { background: "#e55a2b" }
                }}
              >
                Login
              </Button>
            )}
          </Box>

          {/* Mobile Menu Button */}
          <IconButton
            sx={{ display: { xs: "block", md: "none" }, color: "#fff" }}
            onClick={toggleMenu}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={isOpen}
        onClose={closeMenu}
        PaperProps={{
          sx: {
            backgroundColor: "#1a1a1a",
            color: "#fff",
            width: 280
          }
        }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 4, fontFamily: "'Outfit', sans-serif" }}>
            GYMOS<span style={{ color: "#ff6b35" }}>.</span>
          </Typography>

          <List sx={{ mb: 4 }}>
            {menuItems.map(item => (
              <ListItem
                key={item.label}
                component={Link}
                to={item.path}
                onClick={closeMenu}
                sx={{
                  borderRadius: "8px",
                  mb: 1,
                  backgroundColor: isActive(item.path) ? "rgba(255,107,53,0.1)" : "transparent",
                  color: isActive(item.path) ? "#ff6b35" : "#fff"
                }}
              >
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: isActive(item.path) ? "700" : "500" }} />
              </ListItem>
            ))}

            {token && role !== "ADMIN" && role !== "STAFF" && (
              <>
                <ListItem
                  component={Link}
                  to={dash.path}
                  onClick={closeMenu}
                  sx={{
                    borderRadius: "8px",
                    mb: 1,
                    backgroundColor: isActive(dash.path) ? "rgba(255,107,53,0.1)" : "transparent",
                    color: isActive(dash.path) ? "#ff6b35" : "#fff"
                  }}
                >
                  <ListItemText primary={dash.label} primaryTypographyProps={{ fontWeight: isActive(dash.path) ? "700" : "500" }} />
                </ListItem>
                {role !== "ADMIN" && (
                  <ListItem
                    component={Link}
                    to="/notifications"
                    onClick={closeMenu}
                    sx={{
                      borderRadius: "8px",
                      mb: 1,
                      backgroundColor: isActive("/notifications") ? "rgba(255,107,53,0.1)" : "transparent",
                      color: isActive("/notifications") ? "#ff6b35" : "#fff"
                    }}
                  >
                    <ListItemIcon>
                      <Badge badgeContent={unreadCount} color="error" overlap="circular">
                        <NotificationsIcon sx={{ color: isActive("/notifications") ? "#ff6b35" : "#fff" }} />
                      </Badge>
                    </ListItemIcon>
                    <ListItemText primary="Notifications" primaryTypographyProps={{ fontWeight: isActive("/notifications") ? "700" : "500" }} />
                  </ListItem>
                )}
                <ListItem
                  component={Link}
                  to="/profile"
                  onClick={closeMenu}
                  sx={{
                    borderRadius: "8px",
                    mb: 1,
                    backgroundColor: isActive("/profile") ? "rgba(255,107,53,0.1)" : "transparent",
                    color: isActive("/profile") ? "#ff6b35" : "#fff"
                  }}
                >
                  <ListItemText primary="My Profile" primaryTypographyProps={{ fontWeight: isActive("/profile") ? "700" : "500" }} />
                </ListItem>
              </>
            )}
          </List>

          <Box sx={{ pt: 4, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
            {token ? (
              <>
                <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                  <Avatar
                    src={profile?.profile_picture ? (profile.profile_picture.startsWith('http') ? profile.profile_picture : `${config.BASE_URL}${profile.profile_picture}`) : undefined}
                    sx={{ width: 45, height: 45, bgcolor: "#ff6b35", mr: 2, fontWeight: 700 }}
                  >
                    {!profile?.profile_picture && (username || "U").charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontWeight: "700", fontSize: "16px" }}>{username}</Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.5)", fontSize: "12px" }}>{role}</Typography>
                  </Box>
                </Box>
                <Button
                  fullWidth
                  variant="outlined"
                  sx={{ color: "#ff4d4d", borderColor: "#ff4d4d", "&:hover": { bgcolor: "rgba(255,77,77,0.05)", borderColor: "#ff4d4d" } }}
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button fullWidth variant="contained" sx={{ background: "#ff6b35" }} component={Link} to="/login" onClick={closeMenu}>
                Login
              </Button>
            )}
          </Box>
        </Box>
      </Drawer>
    </>
  );
}

export default Navbar;
