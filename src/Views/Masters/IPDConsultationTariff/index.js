import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import LoadingScreen from "../../../Components/Loading/index";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import { getRequest, postRequest, putRequest } from "../../../service/apiService";
import { MAS_SERVICE_CATEGORY, MAS_DEPARTMENT, DOCTOR, GET_ALL_ACT_MAS_DEPT_FOR_DROPDOWN_END_URL, REQUEST_PARAM_DEPARTMENT_TYPE_CODE, FILTER_OPD_DEPT } from "../../../config/apiConfig";

const IPDConsultationTariff = () => {
  const [data, setData] = useState([]);
  const [formData, setFormData] = useState({
    serviceCategory: "",
    serviceCategoryId: "",
    visitType: "",
    visitTypeId: "",
    department: "",
    departmentId: "",
    doctor: "",
    doctorId: "",
    charge: "",
    validFrom: "",
    validTo: "",
  });

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    id: null,
    newStatus: "",
    name: ""
  });

  const [serviceCategoryOptions, setServiceCategoryOptions] = useState([]);
  const [visitTypeOptions, setVisitTypeOptions] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [doctorData, setDoctorData] = useState([]);
  const [filterDoctorData, setFilterDoctorData] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [isFormValid, setIsFormValid] = useState(false);
  const [popupMessage, setPopupMessage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [fetchingDoctors, setFetchingDoctors] = useState(false);

  // Filter states
  const [doctorFilter, setDoctorFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = DEFAULT_ITEMS_PER_PAGE;

  const hospitalId = sessionStorage.getItem("hospitalId");

  // ================= API CALLS =================

  const fetchIPDTariffData = async (page = 0) => {
    setLoading(true);
    try {
      let url = `/master/ipdConsultationTariff/getAll?page=${page}&size=${itemsPerPage}`;

      if (departmentFilter) {
        url += `&departmentId=${departmentFilter}`;
      }
      if (doctorFilter) {
        url += `&doctorId=${doctorFilter}`;
      }

      const response = await getRequest(url);

      if (response.status === 200 && response.response) {
        const paginatedData = response.response;

        if (!paginatedData.content || paginatedData.content.length === 0) {
          setData([]);
          setTotalPages(0);
          setTotalItems(0);
          setCurrentPage(1);
          return;
        }

        const transformedData = paginatedData.content.map(item => ({
          id: item.tariffId,
          serviceCategory: item.serviceCategoryName,
          serviceCategoryId: item.serviceCategoryId,
          visitType: item.visitTypeName,
          visitTypeId: item.visitTypeId,
          department: item.departmentName,
          departmentId: item.departmentId,
          doctor: item.doctorName,
          doctorId: item.doctorId,
          charge: item.baseTariff,
          validFrom: item.fromDate,
          validTo: item.toDate,
          status: item.status
        }));

        setData(transformedData);
        setTotalPages(paginatedData.totalPages || 0);
        setTotalItems(paginatedData.totalElements || 0);
        setCurrentPage((paginatedData.number || 0) + 1);
      } else {
        setData([]);
        setTotalPages(0);
        setTotalItems(0);
      }
    } catch (error) {
      console.error("Error fetching IPD Tariff data:", error);
      setData([]);
      setTotalPages(0);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchServiceCategories = async () => {
    try {
      const response = await getRequest(`${MAS_SERVICE_CATEGORY}/getAll/1`);
      if (response.status === 200) {
        let categories = [];
        if (Array.isArray(response.response)) {
          categories = response.response;
        } else if (response.response && Array.isArray(response.response.content)) {
          categories = response.response.content;
        }

        const categoryOptions = categories
          .filter(cat => cat.status?.toLowerCase() === "y")
          .map(cat => ({
            id: cat.id || cat.serviceCategoryId,
            name: cat.serviceCatName || cat.serviceCategoryName
          }));
        setServiceCategoryOptions(categoryOptions);
        return categoryOptions;
      } else {
        setServiceCategoryOptions([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching Service Category data:", error);
      setServiceCategoryOptions([]);
      return [];
    }
  };

  const fetchVisitTypes = async () => {
    try {
      const response = await getRequest("/master/masVisitType/getAll/1");

      if (response && response.status === 200 && response.response && Array.isArray(response.response)) {
        const visitTypeOptions = response.response
          .filter(type => type.status?.toLowerCase() === "y")
          .map(type => ({
            id: type.visitTypeId,
            name: type.visitTypeName
          }));

        setVisitTypeOptions(visitTypeOptions);
        return visitTypeOptions;
      } else {
        setVisitTypeOptions([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching Visit Type data:", error);
      setVisitTypeOptions([]);
      return [];
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await getRequest(`${GET_ALL_ACT_MAS_DEPT_FOR_DROPDOWN_END_URL}?${REQUEST_PARAM_DEPARTMENT_TYPE_CODE}=${FILTER_OPD_DEPT}`);
      if (response.status === 200 && Array.isArray(response.response)) {
        setDepartmentData(response.response);
        return response.response;
      } else if (Array.isArray(response)) {
        setDepartmentData(response);
        return response;
      } else {
        setDepartmentData([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching Department data:", error);
      setDepartmentData([]);
      return [];
    }
  };

  const fetchDoctorsForFilter = async (departmentId) => {
    if (!departmentId) {
      setFilterDoctorData([]);
      return;
    }
    try {
      const response = await getRequest(`${DOCTOR}/doctorBySpeciality/${departmentId}`);
      if (response.status === 200 && Array.isArray(response.response)) {
        setFilterDoctorData(response.response);
      } else {
        setFilterDoctorData([]);
      }
    } catch (error) {
      console.error("Error fetching doctors for filter:", error);
      setFilterDoctorData([]);
    }
  };

  const fetchDoctorsForForm = async (departmentId) => {
    if (!departmentId) {
      setDoctorData([]);
      return [];
    }
    setFetchingDoctors(true);
    try {
      const response = await getRequest(`${DOCTOR}/doctorBySpeciality/${departmentId}`);
      if (response.status === 200 && Array.isArray(response.response)) {
        setDoctorData(response.response);
        return response.response;
      } else {
        setDoctorData([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching doctors for form:", error);
      setDoctorData([]);
      return [];
    } finally {
      setFetchingDoctors(false);
    }
  };

  // ================= EFFECTS =================
  useEffect(() => {
    const loadInitialData = async () => {
      await fetchServiceCategories();
      await fetchVisitTypes();
      await fetchDepartments();
      await fetchIPDTariffData(0);
    };
    loadInitialData();
  }, []);

  // ================= FILTER HANDLERS =================
  const handleDepartmentFilterChange = (e) => {
    const deptId = e.target.value;
    setDepartmentFilter(deptId);
    setDoctorFilter("");
    if (deptId) {
      fetchDoctorsForFilter(deptId);
    } else {
      setFilterDoctorData([]);
    }
  };

  const handleDoctorFilterChange = (e) => {
    setDoctorFilter(e.target.value);
  };

  const handleRefresh = () => {
    setDepartmentFilter("");
    setDoctorFilter("");
    setFilterDoctorData([]);
    setCurrentPage(1);
    fetchIPDTariffData(0);
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchIPDTariffData(0);
  };

  // ================= FORM HANDLERS =================
  const handleInputChange = async (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      const selectedDept = departmentData.find(dept => dept.id === parseInt(value));

      setFormData(prev => ({
        ...prev,
        department: selectedDept?.departmentName || "",
        departmentId: value,
        doctor: "",
        doctorId: ""
      }));

      if (value) {
        await fetchDoctorsForForm(parseInt(value));
      } else {
        setDoctorData([]);
      }

      setTimeout(() => {
        setFormData(prev => {
          validateForm(prev);
          return prev;
        });
      }, 100);

    } else if (name === "doctor") {
      const selectedDoc = doctorData.find(doc => doc.userId === parseInt(value));

      setFormData(prev => {
        const updatedForm = {
          ...prev,
          doctor: selectedDoc?.doctorName || selectedDoc ? `Dr. ${selectedDoc.firstName} ${selectedDoc.middleName || ''} ${selectedDoc.lastName}`.trim().replace(/\s+/g, ' ') : "",
          doctorId: value
        };
        validateForm(updatedForm);
        return updatedForm;
      });

    } else if (name === "serviceCategory") {
      const selectedCategory = serviceCategoryOptions.find(cat => cat.id === parseInt(value));

      setFormData(prev => {
        const updatedForm = {
          ...prev,
          serviceCategory: selectedCategory?.name || "",
          serviceCategoryId: value
        };
        validateForm(updatedForm);
        return updatedForm;
      });

    } else if (name === "visitType") {
      const selectedVisitType = visitTypeOptions.find(type => type.id === parseInt(value));

      setFormData(prev => {
        const updatedForm = {
          ...prev,
          visitType: selectedVisitType?.name || "",
          visitTypeId: value
        };
        validateForm(updatedForm);
        return updatedForm;
      });

    } else {
      setFormData(prev => {
        const updatedForm = { ...prev, [name]: value };
        validateForm(updatedForm);
        return updatedForm;
      });
    }
  };

  const validateForm = (formDataToValidate) => {
    const requiredFieldsFilled = formDataToValidate.serviceCategoryId &&
      formDataToValidate.visitTypeId &&
      formDataToValidate.departmentId &&
      formDataToValidate.doctorId &&
      formDataToValidate.charge &&
      formDataToValidate.validFrom &&
      formDataToValidate.validTo;

    if (!requiredFieldsFilled) {
      setIsFormValid(false);
      return;
    }

    if (!formDataToValidate.validFrom || formDataToValidate.validFrom.trim() === "") {
      setIsFormValid(false);
      return;
    }

    if (!formDataToValidate.validTo || formDataToValidate.validTo.trim() === "") {
      setIsFormValid(false);
      return;
    }

    const fromDate = new Date(formDataToValidate.validFrom);
    const toDate = new Date(formDataToValidate.validTo);

    if (fromDate >= toDate) {
      setIsFormValid(false);
      return;
    }

    setIsFormValid(true);
  };

  const resetForm = () => {
    setFormData({
      serviceCategory: "",
      serviceCategoryId: "",
      visitType: "",
      visitTypeId: "",
      department: "",
      departmentId: "",
      doctor: "",
      doctorId: "",
      charge: "",
      validFrom: "",
      validTo: "",
    });
    setDoctorData([]);
    setIsFormValid(false);
    setFormLoading(false);
    setEditingRecord(null);
  };

  // ================= SAVE =================
  const handleSave = async (e) => {
    e.preventDefault();

    if (!isFormValid || saving) {
      return;
    }

    const fromDate = new Date(formData.validFrom);
    const toDate = new Date(formData.validTo);

    if (fromDate >= toDate) {
      showPopup("Valid From date must be before Valid To date", "error");
      return;
    }

    if (!editingRecord) {
      const existingRecords = data.filter(rec =>
        rec.departmentId === parseInt(formData.departmentId) &&
        rec.doctorId === parseInt(formData.doctorId) &&
        rec.serviceCategoryId === parseInt(formData.serviceCategoryId) &&
        rec.visitTypeId === parseInt(formData.visitTypeId)
      );

      if (existingRecords.length > 0) {
        showPopup("A record with this combination of Department, Doctor, Service Category, and Visit Type already exists", "error");
        return;
      }
    }

    setSaving(true);

    const fromDateStr = formData.validFrom;
    const toDateStr = formData.validTo;

    const fromDateISO = fromDateStr + "T00:00:00";
    const toDateISO = toDateStr + "T23:59:59";

    const payload = {
      serviceCategoryId: parseInt(formData.serviceCategoryId, 10),
      visitTypeId: parseInt(formData.visitTypeId, 10),
      departmentId: parseInt(formData.departmentId, 10),
      doctorId: parseInt(formData.doctorId, 10),
      hospitalId: parseInt(hospitalId, 10),
      baseTariff: parseFloat(formData.charge),
      fromDate: fromDateISO,
      toDate: toDateISO
    };

    try {
      if (editingRecord) {
        const response = await putRequest(
          `/master/ipdConsultationTariff/update/${editingRecord.id}`,
          payload
        );
        if (response.status === 200) {
          setPopupMessage({
            message: "Updated Successfully",
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              fetchIPDTariffData(currentPage - 1);
              setShowForm(false);
            }
          });
        } else {
          throw new Error(response.message || "Update failed");
        }
      } else {
        const response = await postRequest("/master/ipdConsultationTariff/create", payload);
        if (response.status === 200 || response.status === 201) {
          setPopupMessage({
            message: "Added Successfully",
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              setShowForm(false);
            }
          });
        } else {
          throw new Error(response.message || "Save failed");
        }
      }
    } catch (error) {
      console.error("Error saving record:", error);
      showPopup(
        error.response?.data?.message || error.message || "Failed to save changes",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ================= EDIT =================
  const handleEdit = async (rec) => {
    setFormLoading(true);
    setShowForm(true);
    setEditingRecord(rec);

    try {
      await Promise.all([
        fetchServiceCategories(),
        fetchVisitTypes(),
        fetchDepartments()
      ]);

      if (rec.departmentId) {
        await fetchDoctorsForForm(rec.departmentId);
      }

      const validFromDate = rec.validFrom ? rec.validFrom.split('T')[0] : "";
      const validToDate = rec.validTo ? rec.validTo.split('T')[0] : "";

      const newFormData = {
        serviceCategory: rec.serviceCategory || "",
        serviceCategoryId: rec.serviceCategoryId?.toString() || "",
        visitType: rec.visitType || "",
        visitTypeId: rec.visitTypeId?.toString() || "",
        department: rec.department || "",
        departmentId: rec.departmentId?.toString() || "",
        doctor: rec.doctor || "",
        doctorId: rec.doctorId?.toString() || "",
        charge: rec.charge?.toString() || "",
        validFrom: validFromDate,
        validTo: validToDate,
      };

      setFormData(newFormData);
      setIsFormValid(true);

    } catch (error) {
      console.error("Error loading edit form:", error);
      showPopup("Error loading form data", "error");
    } finally {
      setFormLoading(false);
    }
  };

  // ================= STATUS SWITCH =================
  const handleSwitchChange = (id, currentStatus, name) => {
    const newStatus = currentStatus?.toLowerCase() === "y" ? "n" : "y";
    setConfirmDialog({
      isOpen: true,
      id: id,
      newStatus,
      name: name
    });
  };

  const handleConfirm = async (confirmed) => {
    if (confirmed && confirmDialog.id !== null) {
      setSaving(true);

      try {
        const response = await putRequest(
          `/master/ipdConsultationTariff/status/${confirmDialog.id}?status=${confirmDialog.newStatus}`
        );

        if (response.status === 200) {
          setPopupMessage({
            message: `Record "${confirmDialog.name}" ${confirmDialog.newStatus?.toLowerCase() === "y" ? "activated" : "deactivated"
              } successfully!`,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              fetchIPDTariffData(currentPage - 1);
              setCurrentPage(1);
            },
          });
        } else {
          throw new Error(response.message || "Failed to update status");
        }
      } catch (error) {
        console.error("Error updating status:", error);
        showPopup("Failed to update status", "error");
      } finally {
        setSaving(false);
      }
    }

    setConfirmDialog({
      isOpen: false,
      id: null,
      newStatus: "",
      name: ""
    });
  };

  const showPopup = (message, type, onCloseCallback = null) => {
    setPopupMessage({
      message, type, onClose: () => {
        setPopupMessage(null);
        if (onCloseCallback) onCloseCallback();
      }
    });
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchIPDTariffData(page - 1);
  };

  // ================= DATE FORMATTING =================
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const d = new Date(dateString);
    return `${String(d.getDate()).padStart(2, "0")}/${String(
      d.getMonth() + 1
    ).padStart(2, "0")}/${d.getFullYear()}`;
  };

  // ================= UI =================
  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                {showForm && <button className="btn-back" title="Back" onClick={handleCancel}><i className="icofont-arrow-left"></i></button>}
                <h4 className="card-title p-1 mb-0 ps-0">IPD Consultation Tariff</h4>
              </div>
              <div className="d-flex align-items-center">
                {!showForm ? (
                  <>
                    <button
                      className="btn btn-success btn-sm me-2"
                      onClick={() => {
                        resetForm();
                        setShowForm(true);
                      }}
                    >
                      Add
                    </button>

                    <button className="btn btn-success btn-sm" onClick={handleRefresh}>
                      Show All
                    </button>
                  </>
                ) : ""}
              </div>
            </div>

            <div className="card-body">
              {!showForm ? (
                <>
                  {/* Filter Section */}
                  <div className="row mb-3 align-items-end">
                    <div className="col-md-3">
                      <label className="form-label">Department</label>
                      <select
                        className="form-select"
                        value={departmentFilter}
                        onChange={handleDepartmentFilterChange}
                      >
                        <option value="">All Departments</option>
                        {departmentData.map((dept) => (
                          <option key={dept.id} value={dept.id.toString()}>
                            {dept.departmentName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-3">
                      <label className="form-label">Doctor</label>
                      <select
                        className="form-select"
                        value={doctorFilter}
                        onChange={handleDoctorFilterChange}
                        disabled={!departmentFilter}
                      >
                        <option value="">All Doctors</option>
                        {filterDoctorData.map((doc) => (
                          <option key={doc.userId} value={doc.userId.toString()}>
                            {doc.doctorName || `Dr. ${doc.firstName} ${doc.middleName || ''} ${doc.lastName || ''}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-2">
                      <button
                        className="btn btn-primary"
                        onClick={handleSearch}
                        disabled={loading}
                      >
                        <i className="mdi mdi-magnify"></i> Search
                      </button>
                    </div>
                  </div>

                  {/* Table Section */}
                  <div className="table-responsive packagelist mt-4">
                    <table className="table table-bordered table-hover align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Service Category</th>
                          <th>Visit Type</th>
                          <th>Department</th>
                          <th>Doctor</th>
                          <th>Charge</th>
                          <th>Valid From</th>
                          <th>Valid To</th>
                          <th>Status</th>
                          <th className="text-center">Edit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loading ? (
                          <tr>
                            <td colSpan="9" className="text-center py-4">
                              <div className="spinner-border spinner-border-sm text-primary me-2" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                              Loading IPD Consultation Tariff data...
                            </td>
                          </tr>
                        ) : data.length > 0 ? (
                          data.map((rec) => (
                            <tr key={rec.id}>
                              <td style={{ textTransform: "capitalize" }}>{rec.serviceCategory || '-'}</td>
                              <td>{rec.visitType || '-'}</td>
                              <td>{rec.department || '-'}</td>
                              <td>{rec.doctor || '-'}</td>
                              <td>{rec.charge ? `₹${Number(rec.charge).toFixed(2)}` : '₹0.00'}</td>
                              <td>{formatDate(rec.validFrom)}</td>
                              <td>{formatDate(rec.validTo)}</td>
                              <td>
                                <div className="form-check form-switch">                                  
                                  <label
                                    className="form-check-label ps-1"
                                    htmlFor={`switch-${rec.id}`}
                                  >
                                  <input
                                    className="form-check-input me-0"
                                    type="checkbox"
                                    checked={rec.status?.toLowerCase() === "y"}
                                    onChange={() => handleSwitchChange(
                                      rec.id,
                                      rec.status,
                                      rec.serviceCategory
                                    )}
                                    id={`switch-${rec.id}`}
                                  />
                                    {rec.status?.toLowerCase() === "y" ? "Active" : "Inactive"}
                                  </label>
                                </div>
                              </td>
                              <td className="text-center">
                                <button
                                  className="btn btn-outline-primary btn-sm"
                                  onClick={() => handleEdit(rec)}
                                  disabled={rec.status?.toLowerCase() !== "y"}
                                >
                                  <i className="fa fa-pencil"></i>
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="9" className="text-center">No Records Found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 0 && (
                    <Pagination
                      totalItems={totalItems}
                      itemsPerPage={itemsPerPage}
                      currentPage={currentPage}
                      onPageChange={handlePageChange}
                    />
                  )}
                </>
              ) : (
                /* Form Section */
                <>
                  {formLoading && <LoadingScreen />}
                  <form className="row align-items-end" onSubmit={handleSave}>
                    <div className="col-md-3 mb-3">
                      <label className="form-label">
                        Service Category <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select mt-1"
                        name="serviceCategory"
                        value={formData.serviceCategoryId}
                        onChange={handleInputChange}
                        required
                        disabled={formLoading}
                      >
                        <option value="">Select Service Category</option>
                        {serviceCategoryOptions.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">
                        Visit Type <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select mt-1"
                        name="visitType"
                        value={formData.visitTypeId}
                        onChange={handleInputChange}
                        required
                        disabled={formLoading}
                      >
                        <option value="">Select Visit Type</option>
                        {visitTypeOptions.length > 0 ? (
                          visitTypeOptions.map((type) => (
                            <option key={type.id} value={type.id.toString()}>
                              {type.name}
                            </option>
                          ))
                        ) : (
                          <option value="" disabled>Loading visit types...</option>
                        )}
                      </select>
                      {visitTypeOptions.length === 0 && !formLoading && (
                        <small className="text-danger">No visit types available. Please check API connection.</small>
                      )}
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">
                        Department <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select mt-1"
                        name="department"
                        value={formData.departmentId}
                        onChange={handleInputChange}
                        required
                        disabled={formLoading}
                      >
                        <option value="">Select Department</option>
                        {departmentData.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.departmentName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">
                        Doctor <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select mt-1"
                        name="doctor"
                        value={formData.doctorId}
                        onChange={handleInputChange}
                        required
                        disabled={!formData.departmentId || formLoading || fetchingDoctors}
                      >
                        <option value="">
                          {fetchingDoctors ? "Loading doctors..." : "Select Doctor"}
                        </option>
                        {doctorData.map((doc) => (
                          <option key={doc.userId} value={doc.userId}>
                            {doc.doctorName || `Dr. ${doc.firstName} ${doc.middleName || ''} ${doc.lastName || ''}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">
                        Charge <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control mt-1"
                        name="charge"
                        placeholder="Enter charge amount"
                        value={formData.charge}
                        onChange={handleInputChange}
                        required
                        disabled={formLoading}
                      />
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">
                        Valid From <span className="text-danger">*</span>
                      </label>
                      <input
                        type="date"
                        className="form-control mt-1"
                        name="validFrom"
                        value={formData.validFrom}
                        onChange={handleInputChange}
                        required
                        disabled={formLoading}
                        max={formData.validTo || undefined}
                      />
                      {formData.validFrom && formData.validTo && new Date(formData.validFrom) >= new Date(formData.validTo) && (
                        <small className="text-danger">Valid From must be before Valid To</small>
                      )}
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label">
                        Valid To <span className="text-danger">*</span>
                      </label>
                      <input
                        type="date"
                        className="form-control mt-1"
                        name="validTo"
                        value={formData.validTo}
                        onChange={handleInputChange}
                        required
                        disabled={formLoading}
                        min={formData.validFrom || undefined}
                      />
                      {formData.validFrom && formData.validTo && new Date(formData.validFrom) >= new Date(formData.validTo) && (
                        <small className="text-danger">Valid To must be after Valid From</small>
                      )}
                    </div>

                    <div className="col-md-3 mb-3">
                      <button
                        type="submit"
                        className={`btn me-2 ${editingRecord ? "btn-success" : "btn-primary"}`}
                        disabled={!isFormValid || saving || formLoading}
                      >
                        {saving ? "Saving..." : editingRecord ? "Update" : "Save"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={handleCancel}
                        disabled={saving || formLoading}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </>
              )}

              {/* Popup Message */}
              {popupMessage && (
                <Popup
                  message={popupMessage.message}
                  type={popupMessage.type}
                  onClose={popupMessage.onClose}
                />
              )}

              {/* Confirmation Dialog */}
              {confirmDialog.isOpen && (
                <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
                  <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Confirm Status Change</h5>
                        <button type="button" className="btn-close" onClick={() => handleConfirm(false)}></button>
                      </div>
                      <div className="modal-body">
                      <p className="mt-2" style={{ fontSize: "14px" }}>
                        Are you sure you want to
                        {confirmDialog.newStatus?.toLowerCase() === "y" ? "activate" : "deactivate"}
                        <strong>{confirmDialog.name}</strong>?
                      </p>
                      </div>
                      <div className="modal-footer">
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleConfirm(false)}
                        >
                          No
                        </button>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleConfirm(true)}
                        >
                          Yes
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IPDConsultationTariff;