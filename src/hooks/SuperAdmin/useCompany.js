import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { PlanService } from '../../API/SuperAdmin/PlanSubcription.Service';
import { CompanyService } from '../../API/SuperAdmin/Company.Service';
import { LocationService } from '../../API/SuperAdmin/Location.service';

const planService = new PlanService();
const companyService = new CompanyService();
const locationService = new LocationService();

export const initialCompanyData = {
  // Company basics
  code: '',
  cin: '',
  name: '',
  typeOfCompany: '',
  registrationYear: '',
  registrationNo: '',
  branchOrDivision: '',

  // Address
  flat: '',
  premiseOrBuilding: '',
  roadStreetLane: '',
  areaLocation: '',
  townCityDistrict: '',
  pincode: '',
  state: '',

  // Contact
  email: '',
  website: '',
  countryCode: '',
  phone: '',
  countryCodePhoneNo: '',
  bankName: '',
  accountNumber: '',

  // Tax
  pan: '',
  tan: '',
  gstin: '',
  typeOfDeductor: '',
  tdsCircle: '',
  tanRegNo: '',
  ainOfPAO_TO_CDDO: '',

  // Statutory
  pfNumber: '',
  pfCoverageDate: '',
  esicNumber: '',
  esicCoverageDate: '',
  ptRegCertificateNumber: '',
  ptEnrCertificateNumber: '',
  lwfRegNumber: '',
  labourIdentificationNo: '',

  // Responsible person
  responsiblePerson: '',
  authorizedPersonName: '',
  designation: '',
  sex: '',
  dateOfBirth: '',
  authPersonEmail: '',
  authPersonPhone: '',
  authPersonPAN: '',
  authPersonCountryCode: '',
  authPersonCountryCodePhone: '',

  // Responsible address
  authPersonFlat: '',
  authPersonPremiseOrBuilding: '',
  authPersonRoadStreetLane: '',
  authPersonAreaLocation: '',
  authPersonTownCityDistrict: '',
  authPersonPincode: '',
  authPersonState: '',

  // PF / contribution
  establishmentCode: '',
  regionCode: '',
  officeCode: '',
  extensionCode: '',
  estId: '',
  fromYear: '',
  toYear: '',
  pfContribution: '',
  emprPercentage: '',
  emplPercentage: '',
  account2: '',
  account21: '',
  account22: '',
  salaryLimit: '',
  pfSalaryLimit: '',
  pensionSalaryLimit: '',
  retirementAge: '',
  groupNo: '',

  // Employer
  principleEmployerName: '',
  principleEmployerAddress: '',

  // Plan & settings
  plan: '',
  leaveSetupType: '',

  // Files
  documentUpload: null,
  logo: null,
};

const formatDate = (value) => (value ? value.split('T')[0] : '');

const toCompanyForm = (company) => ({
  code: company.code ?? '',
  cin: company.cin ?? '',
  name: company.name ?? '',
  typeOfCompany: company.typeOfCompany ?? '',
  registrationYear: company.registrationYear ?? '',
  registrationNo: company.registrationNo ?? '',
  branchOrDivision: company.branchOrDivision ?? '',

  flat: company.flat ?? '',
  premiseOrBuilding: company.premiseOrBuilding ?? '',
  roadStreetLane: company.roadStreetLane ?? '',
  areaLocation: company.areaLocation ?? '',
  townCityDistrict: company.townCityDistrict ?? '',
  pincode: company.pincode ?? '',
  state: company.state ?? '',

  email: company.email ?? '',
  website: company.website ?? '',
  countryCode: company.countryCodePhoneNo?.slice(0, 2) || '',
  phone: company.countryCodePhoneNo?.slice(2) || '',
  countryCodePhoneNo: company.countryCodePhoneNo ?? '',
  bankName: company.bankName ?? '',
  accountNumber: company.accountNumber ?? '',

  pan: company.pan ?? '',
  tan: company.tan ?? '',
  gstin: company.gstin ?? '',
  typeOfDeductor: company.typeOfDeductor ?? '',
  tdsCircle: company.tdsCircle ?? '',
  tanRegNo: company.tanRegNo ?? '',
  ainOfPAO_TO_CDDO: company.ainOfPAO_TO_CDDO ?? '',

  pfNumber: company.pfNumber ?? '',
  pfCoverageDate: formatDate(company.pfCoverageDate),
  esicNumber: company.esicNumber ?? '',
  esicCoverageDate: formatDate(company.esicCoverageDate),
  ptRegCertificateNumber: company.ptRegCertificateNumber ?? '',
  ptEnrCertificateNumber: company.ptEnrCertificateNumber ?? '',
  lwfRegNumber: company.lwfRegNumber ?? '',
  labourIdentificationNo: company.labourIdentificationNo ?? '',

  responsiblePerson: company.responsiblePerson ?? '',
  authorizedPersonName: company.authorizedPersonName ?? '',
  designation: company.designation ?? '',
  sex: company.sex ?? '',
  dateOfBirth: formatDate(company.dateOfBirth),
  authPersonEmail: company.authPersonEmail ?? '',
  authPersonPhone: company.authPersonCountryCodePhone?.slice(2) || '',
  authPersonPAN: company.authPersonPAN ?? '',
  authPersonCountryCode: company.authPersonCountryCodePhone?.slice(0, 2) || '',
  authPersonCountryCodePhone: company.authPersonCountryCodePhone ?? '',

  authPersonFlat: company.authPersonFlat ?? '',
  authPersonPremiseOrBuilding: company.authPersonPremiseOrBuilding ?? '',
  authPersonRoadStreetLane: company.authPersonRoadStreetLane ?? '',
  authPersonAreaLocation: company.authPersonAreaLocation ?? '',
  authPersonTownCityDistrict: company.authPersonTownCityDistrict ?? '',
  authPersonPincode: company.authPersonPincode ?? '',
  authPersonState: company.authPersonState ?? '',

  establishmentCode: company.establishmentCode ?? '',
  regionCode: company.regionCode ?? '',
  officeCode: company.officeCode ?? '',
  extensionCode: company.extensionCode ?? '',
  estId: company.estId ?? '',
  fromYear: company.fromYear ?? '',
  toYear: company.toYear ?? '',
  pfContribution: company.pfContribution ?? '',
  emprPercentage: company.emprPercentage ?? '',
  emplPercentage: company.emplPercentage ?? '',
  account2: company.account2 ?? '',
  account21: company.account21 ?? '',
  account22: company.account22 ?? '',
  salaryLimit: company.salaryLimit ?? '',
  pfSalaryLimit: company.pfSalaryLimit ?? '',
  pensionSalaryLimit: company.pensionSalaryLimit ?? '',
  retirementAge: company.retirementAge ?? '',
  groupNo: company.groupNo ?? '',

  principleEmployerName: company.principleEmployerName ?? '',
  principleEmployerAddress: company.principleEmployerAddress ?? '',

  plan: company.plan?._id ?? company.plan ?? '',
  leaveSetupType: company.leaveSetupType ?? '',

  documentUpload: null,
  logo: company.logo ?? null,
});

export const useCompany = () => {
  const queryClient = useQueryClient();
  const [companyData, setCompanyData] = useState(initialCompanyData);
  const [editId, setEditId] = useState(null);

  const plansQuery = useQuery({
    queryKey: ['plans'],
    queryFn: async () => {
      const response = await planService.getPlans();
      return response?.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  const statesQuery = useQuery({
    queryKey: ['states'],
    queryFn: async () => {
      const response = await locationService.getStates();
      return response?.data || [];
    },
    staleTime: 30 * 60 * 1000,
  });

  const countryCodeQuery = useQuery({
    queryKey: ['countryCodes'],
    queryFn: async () => {
      const response = await locationService.getCountrycode();
      return response?.data || [];
    },
    staleTime: 60 * 60 * 1000,
  });

  const districtsQuery = useQuery({
    queryKey: ['districts', companyData.state],
    enabled: Boolean(companyData.state),
    queryFn: async () => {
      const response = await locationService.getDistricts(companyData.state);
      return response?.data || [];
    },
  });

  const companiesQuery = useQuery({
    queryKey: ['companies'],
    queryFn: async () => {
      const response = await companyService.getCompanies();
      console.log(response);
      return response?.data || [];
    },
  });

  const buildFormData = useCallback((data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });

    formData.set(
      'countryCodePhoneNo',
      `${data.countryCode || ''}${data.phone || ''}`
    );

    formData.set(
      'authPersonCountryCodePhone',
      `${data.authPersonCountryCode || ''}${data.authPersonPhone || ''}`
    );

    return formData;
  }, []);

 const saveCompanyMutation = useMutation({
  mutationFn: async (payload) => {
    if (editId) {
      return companyService.updateCompany(editId, payload);
    }
    return companyService.addCompany(payload);
  },

  onSuccess: (response) => {
    queryClient.invalidateQueries({ queryKey: ['companies'] });

    const savedCompany = response?.data || response?.company;

    // ✅ SHOW GENERATED CODE AFTER CREATE
    if (!editId && savedCompany?.code) {
      setCompanyData((prev) => ({
        ...prev,
        code: savedCompany.code
      }));
    }

    toast.success(`Company ${editId ? 'updated' : 'created'} successfully`);

    // ✅ DO NOT CLEAR FORM IMMEDIATELY
    setEditId(null);
  },

  onError: (err) => {
    toast.error(err.response?.data?.message || 'Failed to save company');
  },
});


  const deleteCompanyMutation = useMutation({
    mutationFn: async (id) => companyService.deleteCompany(`${id}?force=true`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success('Company deleted successfully');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to delete company');
    },
  });

  const toggleCompanyStatusMutation = useMutation({
  mutationFn: async (id) => companyService.toggleCompanyStatus(id),
  
  onSuccess: (data) => {
    queryClient.invalidateQueries({ queryKey: ['companies'] });

    toast.success(
      data?.message || 'Company status updated successfully'
    );
  },

  onError: (err) => {
    toast.error(
      err.response?.data?.message || 'Failed to update company status'
    );
  },
});


  const handleChange = useCallback((e) => {
    const { name, value, type, files } = e.target;
    setCompanyData((prev) => ({
      ...prev,
      [name]: type === 'file' ? files?.[0] : value,
    }));
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      if (e && e.preventDefault) {
        e.preventDefault();
      }
      const formData = buildFormData(companyData);
      saveCompanyMutation.mutate(formData);
    },
    [buildFormData, companyData, saveCompanyMutation]
  );

  const handleEdit = useCallback((company) => {
    setCompanyData(toCompanyForm(company));
    setEditId(company._id);
  }, []);

  const resetForm = useCallback(() => {
    setCompanyData(initialCompanyData);
    setEditId(null);
  }, []);

  const deleteCompany = useCallback(
    (id) => deleteCompanyMutation.mutate(id),
    [deleteCompanyMutation]
  );

  const queries = useMemo(
    () => ({
      plans: plansQuery.data || [],
      states: statesQuery.data || [],
      districts: districtsQuery.data || [],
      countryCodes: countryCodeQuery.data || [],
      companies: companiesQuery.data || [],
    }),
    [
      plansQuery.data,
      statesQuery.data,
      districtsQuery.data,
      countryCodeQuery.data,
      companiesQuery.data,
    ]
  );

  return {
    companyData,
    setCompanyData,
    editId,
    handleChange,
    handleSubmit,
    handleEdit,
    resetForm,
    deleteCompany,
     toggleCompanyStatus: (id) =>
    toggleCompanyStatusMutation.mutate(id),
    queries,
    loading: {
      isSaving: saveCompanyMutation.isPending,
      isDeleting: deleteCompanyMutation.isPending,
      isCompaniesLoading: companiesQuery.isLoading,
      isPlansLoading: plansQuery.isLoading,
      isStatesLoading: statesQuery.isLoading,
      isDistrictsLoading: districtsQuery.isLoading,
    },
  };
};
