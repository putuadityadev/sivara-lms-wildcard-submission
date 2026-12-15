import teacherMenu from './teacherMenu';
import studentMenu from './studentMenu';
import principalMenu from './principalMenu';
import adminMenu from './adminMenu';

// ==============================|| SIVARA LMS — MENU ITEMS REGISTRY ||============================== //

export const roleMenuMap = {
  teacher: [teacherMenu],
  student: [studentMenu],
  principal: [principalMenu],
  admin: [adminMenu]
};

export function getMenuItemsForRole(role = 'teacher') {
  return {
    items: roleMenuMap[role] || [teacherMenu]
  };
}

const menuItems = {
  items: [teacherMenu]
};

export default menuItems;
