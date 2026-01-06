import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RoleService } from '../../API/SuperAdmin/Role.Service';

const roleService = new RoleService();

export const useRole = () => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({ roleName: '' });
  const [editId, setEditId] = useState(null);
  const [notify, setNotify] = useState({
    open: false,
    message: '',
    type: 'success',
  });

  // Fetch all roles
  const {
    data: roles = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const response = await roleService.getRole();
      const data = response?.data || response;
      return Array.isArray(data) ? data : [data];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Create role mutation
  const createMutation = useMutation({
    mutationFn: async (data) => {
      return roleService.addRole(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setFormData({ roleName: '' });
      showNotification('Role created successfully!', 'success');
    },
    onError: (err) => {
      const errorMessage =
        err.response?.data?.message || err.message || 'Error creating role';
      showNotification(errorMessage, 'error');
    },
  });

  // Update role mutation
  const updateMutation = useMutation({
    mutationFn: async (data) => {
      return roleService.updateRole(editId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      setFormData({ roleName: '' });
      setEditId(null);
      showNotification('Role updated successfully!', 'success');
    },
    onError: (err) => {
      const errorMessage =
        err.response?.data?.message || err.message || 'Error updating role';
      showNotification(errorMessage, 'error');
    },
  });

  // Delete role mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return roleService.deleteRole(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      showNotification('Role deleted successfully!', 'success');
    },
    onError: (err) => {
      const errorMessage =
        err.response?.data?.message || err.message || 'Error deleting role';
      showNotification(errorMessage, 'error');
    },
  });

  // Notification handler
  const showNotification = (message, type = 'success') => {
    setNotify({
      open: true,
      message,
      type,
    });
    setTimeout(() => {
      setNotify({ ...notify, open: false });
    }, 4000);
  };

  // Handle form change
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  // Handle submit (create or update)
  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!formData.roleName.trim()) {
        showNotification('Role name is required', 'error');
        return;
      }

      if (editId) {
        updateMutation.mutate(formData);
      } else {
        createMutation.mutate(formData);
      }
    },
    [formData, editId, createMutation, updateMutation]
  );

  // Handle edit
  const handleEdit = useCallback((role) => {
    setFormData({ roleName: role.roleName });
    setEditId(role._id);
  }, []);

  // Handle delete
  const handleDelete = useCallback((id) => {
    deleteMutation.mutate(id);
  }, [deleteMutation]);

  // Handle cancel edit
  const handleCancel = useCallback(() => {
    setFormData({ roleName: '' });
    setEditId(null);
  }, []);

  // Handle close notification
  const handleCloseNotify = useCallback(() => {
    setNotify({ ...notify, open: false });
  }, [notify]);

  return {
    // State
    roles,
    formData,
    editId,
    notify,
    isLoading,
    error,

    // Loading states
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Handlers
    handleChange,
    handleSubmit,
    handleEdit,
    handleDelete,
    handleCancel,
    handleCloseNotify,
    showNotification,
    refetch,
  };
};
