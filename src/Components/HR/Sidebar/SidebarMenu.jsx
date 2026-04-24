import { List } from '@mui/material';
import { menuItems } from './menuItems';
import { MenuItem, MenuItemWithSubmenu } from './MenuItem';

export default function SidebarMenu({
  location,
  openMenu,
  openSubMenu,
  toggleMenu,
  toggleSubMenu,
  onNavigate,
}) {
  return (
    <>
      {/* Dashboard */}
      <MenuItem
        item={menuItems.dashboard}
        isActive={location.pathname === menuItems.dashboard.path}
        onClick={() => onNavigate(menuItems.dashboard.path)}
      />

      {/* Masters */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.masters}
          isOpen={openMenu === menuItems.masters.key}
          onToggle={() => toggleMenu(menuItems.masters.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>

      {/* Payroll */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.payroll}
          isOpen={openMenu === menuItems.payroll.key}
          onToggle={() => toggleMenu(menuItems.payroll.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>

      {/* HR */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.hr}
          isOpen={openMenu === menuItems.hr.key}
          onToggle={() => toggleMenu(menuItems.hr.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>

      {/* Finance */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.finance}
          isOpen={openMenu === menuItems.finance.key}
          onToggle={() => toggleMenu(menuItems.finance.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>

      {/* Reports */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.reports}
          isOpen={openMenu === menuItems.reports.key}
          onToggle={() => toggleMenu(menuItems.reports.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>

      {/* Recruitment */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.recruitment}
          isOpen={openMenu === menuItems.recruitment.key}
          onToggle={() => toggleMenu(menuItems.recruitment.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>

      {/* ✅ SELF SERVICE (ADD THIS) */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.selfservice}
          isOpen={openMenu === menuItems.selfservice.key}
          onToggle={() => toggleMenu(menuItems.selfservice.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>

      {/* Time Tracker */}
      <List>
        <MenuItemWithSubmenu
          item={menuItems.timetracker}
          isOpen={openMenu === menuItems.timetracker.key}
          onToggle={() => toggleMenu(menuItems.timetracker.key)}
          location={location}
          openSubMenu={openSubMenu}
          toggleSubMenu={toggleSubMenu}
          onNavigate={onNavigate}
        />
      </List>
    </>
  );
}