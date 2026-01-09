import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DocumentVerificationService } from '../../API/HR Services/DocumnetVerification.service';
import { EmployeService } from '../../API/HR Services/Employee.service';
import { DocumentmasterService } from '../../API/HR Services/Document.service';

const documentVerificationService = new DocumentVerificationService();
const employeService = new EmployeService();
const documentmasterService = new DocumentmasterService();

/**
 * Custom hook for Document Verification CRUD operations using TanStack Query
 * Handles fetching, uploading, updating, and deleting documents
 */
export const useDocumentVerification = () => {
  const queryClient = useQueryClient();

  // 📋 Fetch all employees
  const useEmployees = () => {
    return useQuery({
      queryKey: ['employees'],
      queryFn: async () => {
        const list = await employeService.getEmploye();
        return Array.isArray(list) ? list : list?.data || [];
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  // 📋 Fetch document masters
  const useDocumentMasters = () => {
    return useQuery({
      queryKey: ['documentMasters'],
      queryFn: async () => {
        const response = await documentmasterService.getDocumentmaster();
        const data = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
            ? response
            : [];
        return data;
      },
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  };

  // 📋 Fetch documents by employee ID
  const useDocumentsByEmployee = (employeeId) => {
    return useQuery({
      queryKey: ['documents', employeeId],
      queryFn: async () => {
        if (!employeeId) return null;
        try {
          const payload = await documentVerificationService.getDocumentsByEmployeeId(employeeId);
          return payload && payload.employeeId ? payload : null;
        } catch {
          return null;
        }
      },
      enabled: !!employeeId,
      staleTime: 3 * 60 * 1000, // 3 minutes
    });
  };

  // 📋 Fetch all documents with employee details
  const useAllDocuments = (enabled = true) => {
    const query = useQuery({
      queryKey: ['allDocuments'],
      queryFn: async () => {
        try {
          const employees = await employeService.getEmploye();
          const empList = Array.isArray(employees) ? employees : employees?.data || [];
          
          const list = await Promise.all(
            empList.map(async (emp) => {
              try {
                const doc = await documentVerificationService.getDocumentsByEmployeeId(
                  emp._id || emp.id
                );
                if (doc && doc.employeeId) {
                  return {
                    _id: doc._id,
                    employeeId: doc.employeeId,
                    name: emp.name || emp.fullName || '',
                    code: emp.code || '',
                    aadhaarCard: doc.aadhaarCard,
                    panCard: doc.panCard,
                    documents: doc.documents || [],
                    createdAt: doc.createdAt,
                  };
                }
                return null;
              } catch {
                return null;
              }
            })
          );
          return list.filter(Boolean);
        } catch (err) {
          console.error('Error fetching all documents:', err);
          return [];
        }
      },
      enabled,
      staleTime: 1 * 60 * 1000, // 1 minute
      retry: 2,
    });

    return {
      ...query,
      refetch: query.refetch,
    };
  };

  // ✅ Upload/Create documents mutation
  const useUploadDocuments = () => {
    return useMutation({
      mutationFn: async ({ employeeId, files }) => {
        // Check if documents already exist
        let existing = null;
        try {
          existing = await documentVerificationService.getDocumentsByEmployeeId(employeeId);
        } catch {}

        // Create FormData for all files
        const fd = new FormData();
        fd.append('employeeId', employeeId);

        // Add all files to form data
        Object.entries(files).forEach(([key, file]) => {
          if (file) {
            fd.append(key, file);
          }
        });

        // Update or create
        if (existing && existing.employeeId) {
          return await documentVerificationService.updateDocuments(employeeId, fd);
        } else {
          return await documentVerificationService.addDocuments(fd);
        }
      },
      onSuccess: (data, variables) => {
        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: ['documents', variables.employeeId] });
        queryClient.invalidateQueries({ queryKey: ['allDocuments'] });
      },
    });
  };

  // 🗑️ Delete document mutation
  const useDeleteDocument = () => {
    return useMutation({
      mutationFn: async ({ employeeId, documentTypeId }) => {
        if (!employeeId || !documentTypeId) {
          throw new Error('Invalid document data');
        }
        return await documentVerificationService.deleteDocuments(employeeId, documentTypeId);
      },
      onSuccess: (data, variables) => {
        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: ['documents', variables.employeeId] });
        queryClient.invalidateQueries({ queryKey: ['allDocuments'] });
      },
    });
  };

  return {
    useEmployees,
    useDocumentMasters,
    useDocumentsByEmployee,
    useAllDocuments,
    useUploadDocuments,
    useDeleteDocument,
  };
};
