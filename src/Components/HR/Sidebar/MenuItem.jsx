import {
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  List,
  Box,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';

const getListItemButtonStyles = (isActive) => ({
  borderRadius: 1.5,
  mb: 0.5,
  ...(isActive
    ? {
        backgroundColor: '#a8e06330',
        '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
          color: 'primary.main',
          fontWeight: 600,
        },
      }
    : { '&:hover': { backgroundColor: '#f5f5f5' } }),
});

const getSubListItemButtonStyles = (isActive) => ({
  pl: 4,
  borderRadius: 1,
  mb: 0.5,
  ...(isActive
    ? {
        backgroundColor: '#a8e06330',
        '& .MuiListItemText-primary': {
          color: 'primary.main',
          fontWeight: 600,
        },
      }
    : { '&:hover': { backgroundColor: '#f5f5f5' } }),
});

const getDeepSubListItemButtonStyles = (isActive) => ({
  pl: 8,
  borderRadius: 1,
  mb: 0.5,
  ...(isActive
    ? {
        backgroundColor: '#a8e06330',
        '& .MuiListItemText-primary': {
          color: 'primary.main',
          fontWeight: 600,
        },
      }
    : { '&:hover': { backgroundColor: '#f5f5f5' } }),
});

// Helper function to determine if text is long and needs smaller font
const getTextStyle = (text) => {
  const longTexts = [
    'Compliance & Documents',
    'Assets Allocation',
    'Salary Component',
    'Salary Template',
    'Configurations',
    'Document Verification',
    'Candidate Selection',
    'Advance Requests',
    'Generate Payroll',
    'Employee Payroll',
    'Report Payroll',
    'Bulk Upload'
  ];
  
  return {
    whiteSpace: 'nowrap',
    fontSize: longTexts.includes(text) ? '13px' : '14px',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  };
};

export function MenuItem({ item, isActive, onClick }) {
  return (
    <ListItemButton sx={getListItemButtonStyles(isActive)} onClick={onClick}>
      <ListItemIcon sx={{ minWidth: 35, color: '#555' }}>
        {item.icon}
      </ListItemIcon>
      <ListItemText 
        primary={item.name} 
        primaryTypographyProps={{ 
          style: getTextStyle(item.name)
        }}
      />
    </ListItemButton>
  );
}

export function MenuItemWithSubmenu({
  item,
  isOpen,
  onToggle,
  location,
  openSubMenu,
  toggleSubMenu,
  onNavigate,
}) {
  return (
    <>
      <ListItemButton
        onClick={onToggle}
        sx={{
          borderRadius: 1.5,
          mb: 0.5,
          '&:hover': { backgroundColor: '#f5f5f5' },
        }}
      >
        <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
          {item.icon}
        </ListItemIcon>
        <ListItemText 
          primary={item.name} 
          primaryTypographyProps={{ 
            style: getTextStyle(item.name)
          }}
        />
        {isOpen ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>

      <Collapse in={isOpen} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {item.items.map((subItem) => {
            // Check if this item has nested submenu
            if (subItem.submenu) {
              return (
                <Box key={subItem.key}>
                  <ListItemButton
                    onClick={() => toggleSubMenu(subItem.key)}
                    sx={{
                      pl: 4,
                      borderRadius: 1,
                      mb: 0.5,
                      '&:hover': { backgroundColor: '#f5f5f5' },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                      {subItem.icon}
                    </ListItemIcon>
                    <ListItemText 
                      primary={subItem.name} 
                      primaryTypographyProps={{ 
                        style: getTextStyle(subItem.name)
                      }}
                    />
                    {openSubMenu === subItem.key ? (
                      <ExpandLess />
                    ) : (
                      <ExpandMore />
                    )}
                  </ListItemButton>

                  <Collapse
                    in={openSubMenu === subItem.key}
                    timeout="auto"
                    unmountOnExit
                  >
                    <List component="div" disablePadding>
                      {subItem.submenu.map((deepItem) => (
                        <ListItemButton
                          key={deepItem.path}
                          sx={getDeepSubListItemButtonStyles(
                            location.pathname === deepItem.path
                          )}
                          onClick={() => onNavigate(deepItem.path)}
                        >
                          <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                            {deepItem.icon}
                          </ListItemIcon>
                          <ListItemText 
                            primary={deepItem.name} 
                            primaryTypographyProps={{ 
                              style: getTextStyle(deepItem.name)
                            }}
                          />
                        </ListItemButton>
                      ))}
                    </List>
                  </Collapse>
                </Box>
              );
            }

            // Regular item without submenu
            return (
              <ListItemButton
                key={subItem.path}
                sx={getSubListItemButtonStyles(
                  location.pathname === subItem.path
                )}
                onClick={() => onNavigate(subItem.path)}
              >
                <ListItemIcon sx={{ minWidth: 35, color: '#666' }}>
                  {subItem.icon}
                </ListItemIcon>
                <ListItemText 
                  primary={subItem.name} 
                  primaryTypographyProps={{ 
                    style: getTextStyle(subItem.name)
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Collapse>
    </>
  );
}