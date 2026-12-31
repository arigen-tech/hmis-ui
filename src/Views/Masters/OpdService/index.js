import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import LoadingScreen from "../../../Components/Loading/index";
import {
  getRequest,
  putRequest,
  postRequest,
} from "../../../service/apiService";
import {
  MAS_OPD_SERVICE,
  MAS_SERVICE_CATEGORY,
  MAS_DEPARTMENT,
  FILTER_OPD_DEPT,
  DOCTOR,
} from "../../../config/apiConfig";
import {
  ADD_OPD_SERVICE_SUCC_MSG,
  UPDATE_OPD_SERVICE_SUCC_MSG,
  FAIL_TO_SAVE_CHANGES,
  FAIL_TO_UPDATE_STS,
} from "../../../config/constants";
import Pagination, {
  DEFAULT_ITEMS_PER_PAGE,
} from "../../../Components/Pagination";

const OPDServiceMaster = () => {
  const [formData, setFormData] = useState({
    baseTariff: "",
    serviceCategory: "",
    departmentId: "",
    doctorId: "",
    fromDate: "",
    toDate: "",
  });

  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    serviceId: null,
    newStatus: false,
    serviceName: "",
  });
  const [editingRowId, setEditingRowId] = useState(null);
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterDoctor, setFilterDoctor] = useState("");
  const [serviceOpdData, setServiceOpdData] = useState([]);
  const [serviceCategoryData, setServiceCategoryData] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [doctorData, setDoctorData] = useState([]);
  const [rowDepartmentData, setRowDepartmentData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [dateError, setDateError] = useState("");
  const [editingService, setEditingService] = useState(null);
  const [popupMessage, setPopupMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [process, setProcess] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  const hospitalId = sessionStorage.getItem("hospitalId");

  const sortServicesByStatus = (services) => {
    return [...services].sort((a, b) => {
      if (a.status?.toLowerCase() === "y" && b.status?.toLowerCase() !== "y")
        return -1;
      if (a.status?.toLowerCase() !== "y" && b.status?.toLowerCase() === "y")
        return 1;
      return 0;
    });
  };

  useEffect(() => {
    fetchServiceOpdData(0);
    fetchAllDepartmentsForFilter();
  }, []);

  useEffect(() => {
    if (showForm) {
      fetchServicecategoryData();
      fetchDepartmentData();
    }
  }, [showForm]);

  useEffect(() => {
    if (showForm && formData.departmentId) {
      fetchDoctorData(formData.departmentId);
    }
  }, [showForm, formData.departmentId]);

  const fetchAllDepartmentsForFilter = async () => {
    try {
      const data = await getRequest(`${MAS_DEPARTMENT}/getAll/1`);
      if (data.status === 200 && Array.isArray(data.response)) {
        const filteredDepartments = data.response.filter(
          (dept) => dept.departmentTypeName === `${FILTER_OPD_DEPT}`,
        );
        setDepartmentData(filteredDepartments);
      }
    } catch (error) {
      console.error("Error fetching departments for filter:", error);
    }
  };

  const fetchDoctorsForFilter = async (departmentId) => {
    if (!departmentId) {
      setDoctorData([]);
      return;
    }
    try {
      const data = await getRequest(
        `${DOCTOR}/doctorBySpeciality/${departmentId}`,
      );
      if (data.status === 200 && Array.isArray(data.response)) {
        setDoctorData(data.response);
      } else {
        setDoctorData([]);
      }
    } catch (error) {
      console.error("Error fetching doctors for filter:", error);
      setDoctorData([]);
    }
  };

  const handleSearch = () => {
    setSearchLoading(true);
    setCurrentPage(1);
    fetchServiceOpdData(0).finally(() => {
      setSearchLoading(false);
    });
  };

  const fetchServiceOpdData = async (page = 0) => {
    if (!searchLoading) {
      setLoading(true);
    }
    try {
      let url = `${MAS_OPD_SERVICE}/getByHospitalId/${hospitalId}?page=${page}&size=${DEFAULT_ITEMS_PER_PAGE}`;
      if (filterDepartment) url += `&departmentId=${filterDepartment}`;
      if (filterDoctor) url += `&doctorId=${filterDoctor}`;
      const data = await getRequest(url);
      if (data.status === 200 && data.response) {
        const sortedContent = sortServicesByStatus(data.response.content);
        setServiceOpdData(sortedContent);
        setTotalPages(data.response.totalPages || 0);
        setTotalItems(data.response.totalElements || 0);
        setCurrentPage(data.response.number + 1);
      } else {
        setServiceOpdData([]);
        setTotalPages(0);
        setTotalItems(0);
      }
    } catch (error) {
      console.error("Error fetching OPD Service data:", error);
      setServiceOpdData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchServicecategoryData = async () => {
    try {
      const data = await getRequest(`${MAS_SERVICE_CATEGORY}/getAll/1`);
      if (data.status === 200 && Array.isArray(data.response)) {
        setServiceCategoryData(data.response);
        return data.response;
      } else {
        setServiceCategoryData([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching Service Category data:", error);
      return [];
    }
  };

  const fetchDepartmentData = async () => {
    try {
      const data = await getRequest(`${MAS_DEPARTMENT}/getAll/1`);
      if (data.status === 200 && Array.isArray(data.response)) {
        const filteredDepartments = data.response.filter(
          (dept) => dept.departmentTypeName === `${FILTER_OPD_DEPT}`,
        );
        setRowDepartmentData(data.response);
        setDepartmentData(filteredDepartments);
        return filteredDepartments;
      } else {
        setRowDepartmentData([]);
        setDepartmentData([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching Department data:", error);
      return [];
    }
  };

  const fetchDoctorData = async (deptId) => {
    try {
      const data = await getRequest(`${DOCTOR}/doctorBySpeciality/${deptId}`);
      if (data.status === 200 && Array.isArray(data.response)) {
        setDoctorData(data.response);
        return data.response;
      } else {
        setDoctorData([]);
        return [];
      }
    } catch (error) {
      console.error("Error fetching Doctor data:", error);
      return [];
    }
  };

  const handleDepartmentFilterChange = (e) => {
    const deptId = e.target.value;
    setFilterDepartment(deptId);
    setFilterDoctor("");
    fetchDoctorsForFilter(deptId);
  };

  const handleDoctorFilterChange = (e) => {
    setFilterDoctor(e.target.value);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchServiceOpdData(page - 1);
  };

  const handleEdit = async (item) => {
    setEditingRowId(item.id);
    try {
      const [categories, departments] = await Promise.all([
        fetchServicecategoryData(),
        fetchDepartmentData(),
      ]);
      const serviceCategoryId =
        categories
          .find((cat) => cat.serviceCatName === item.serviceCategory)
          ?.id?.toString() || "";
      const departmentId =
        departments
          .find((dept) => dept.departmentName === item.departmentName)
          ?.id?.toString() || "";
      let doctors = [];
      let doctorId = "";
      if (departmentId) {
        doctors = await fetchDoctorData(departmentId);
        const fullName =
          `${item.doctorFirstName || ""} ${item.doctorMiddleName || ""} ${item.doctorLastName || ""}`.trim();
        const doctor = doctors.find((doc) => {
          const docFullName =
            `${doc.firstName || ""} ${doc.middleName || ""} ${doc.lastName || ""}`.trim();
          return docFullName === fullName;
        });
        doctorId = doctor?.userId?.toString() || "";
      }
      const newFormData = {
        baseTariff: item.baseTariff?.toString() || "",
        serviceCategory: serviceCategoryId,
        departmentId: departmentId,
        doctorId: doctorId,
        fromDate: item.fromDate ? item.fromDate.split("T")[0] : "",
        toDate: item.toDate ? item.toDate.split("T")[0] : "",
      };
      setFormData(newFormData);
      setEditingService(item);
      const isValid = !!(
        newFormData.baseTariff &&
        newFormData.serviceCategory &&
        newFormData.departmentId &&
        newFormData.doctorId &&
        newFormData.fromDate &&
        newFormData.toDate
      );
      setIsFormValid(isValid);
      setShowForm(true); // only switch views once data is loaded
    } catch (error) {
      console.error("Error loading edit form:", error);
    } finally {
      setEditingRowId(null);
    }
  };

  const resetForm = () => {
    setEditingService(null);
    setShowForm(false);
    setFormData({
      baseTariff: "",
      serviceCategory: "",
      departmentId: "",
      doctorId: "",
      fromDate: "",
      toDate: "",
    });
    setIsFormValid(false);
    setDateError("");
    setDoctorData([]);
    setFormLoading(false);
  };

  const showPopup = (message, type = "info", onCloseCallback = null) => {
    setPopupMessage({
      message,
      type,
      onClose: () => {
        setPopupMessage(null);
        if (onCloseCallback) onCloseCallback();
      },
    });
    if (type !== "success") {
      setTimeout(() => setPopupMessage(null), 5000);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    setProcess(true);

    const payload = {
      baseTariff: parseFloat(formData.baseTariff),
      serviceCategory: parseInt(formData.serviceCategory, 10),
      departmentId: parseInt(formData.departmentId, 10),
      doctorId: parseInt(formData.doctorId, 10),
      hospitalId: parseInt(hospitalId, 10),
      fromDate: new Date(formData.fromDate).toISOString(),
      toDate: new Date(formData.toDate).toISOString(),
    };

    try {
      let response;
      if (editingService) {
        response = await putRequest(
          `${MAS_OPD_SERVICE}/update/${editingService.id}`,
          payload,
        );
      } else {
        response = await postRequest(`${MAS_OPD_SERVICE}/save`, payload);
      }

      const resultStatus = response?.data?.status ?? response?.status;
      const resultMessage = response?.data?.message ?? response?.message;

      if (resultStatus === 409) {
        showPopup(resultMessage || "Duplicate entry found!", "error");
        setProcess(false);
        return;
      }

      if (resultStatus !== 200 && resultStatus !== 201) {
        showPopup(resultMessage || FAIL_TO_SAVE_CHANGES, "error");
        setProcess(false);
        return;
      }

      // Success case
      const successMessage = editingService
        ? UPDATE_OPD_SERVICE_SUCC_MSG
        : ADD_OPD_SERVICE_SUCC_MSG;

      setPopupMessage({
        message: successMessage,
        type: "success",
        onClose: async () => {
          setPopupMessage(null);
          await fetchServiceOpdData(0);
          setCurrentPage(1);
          resetForm();
        },
      });
    } catch (error) {
      console.error("Error saving OPD Service:", error);
      if (
        error.response?.status === 409 ||
        error.response?.data?.status === 409
      ) {
        showPopup(
          error.response?.data?.message ||
          "Doctor tariff already exists for the selected service category, hospital, department and date range",
          "error",
        );
      } else if (error.response?.data?.message) {
        showPopup(error.response.data.message, "error");
      } else {
        showPopup(FAIL_TO_SAVE_CHANGES, "error");
      }
    } finally {
      setProcess(false);
    }
  };

  const handleSwitchChange = (id, name, newStatus) => {
    setCurrentItem(name);
    setConfirmDialog({
      isOpen: true,
      serviceId: id,
      newStatus,
      serviceName: name,
    });
  };

  const handleConfirm = async (confirmed) => {
    if (confirmed && confirmDialog.serviceId !== null) {
      setProcess(true);
      try {
        await putRequest(
          `${MAS_OPD_SERVICE}/updateStatus/${confirmDialog.serviceId}?status=${confirmDialog.newStatus}`,
        );
        setPopupMessage({
          message: `Service "${confirmDialog.serviceName}" ${confirmDialog.newStatus?.toLowerCase() === "y" ? "activated" : "deactivated"} successfully!`,
          type: "success",
          onClose: async () => {
            setPopupMessage(null);
            await fetchServiceOpdData(currentPage - 1);
          },
        });
      } catch (error) {
        console.error("Error updating status:", error);
        showPopup(FAIL_TO_UPDATE_STS, "error");
      } finally {
        setProcess(false);
      }
    }
    setConfirmDialog({
      isOpen: false,
      serviceId: null,
      newStatus: false,
      serviceName: "",
    });
  };

  const isDateRangeValid = (fromDate, toDate) => {
    if (!fromDate || !toDate) return true;
    return new Date(fromDate) <= new Date(toDate);
  };

  const validateForm = (data) => {
    const hasRequiredFields =
      !!data.baseTariff &&
      parseFloat(data.baseTariff) > 0 &&
      !!data.serviceCategory &&
      !!data.departmentId &&
      !!data.doctorId &&
      !!data.fromDate &&
      !!data.toDate;
    if (!hasRequiredFields) {
      setDateError("");
      return false;
    }
    if (!isDateRangeValid(data.fromDate, data.toDate)) {
      setDateError("From Date must be before or equal to To Date.");
      return false;
    }
    setDateError("");
    return true;
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;

    if (id === "baseTariff") {
      if (value === "") {
        setFormData((prev) => {
          const updated = { ...prev, [id]: value };
          setIsFormValid(validateForm(updated));
          return updated;
        });
        return;
      }

      if (/[-+eE]/.test(value)) {
        return;
      }

      // Only digits with an optional single decimal point
      const regex = /^\d*\.?\d*$/;
      if (!regex.test(value)) {
        return;
      }

      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        if (numValue <= 0) {
          return;
        }
        if (value.includes(".") && value.split(".")[1].length > 2) {
          return;
        }
      }

      setFormData((prev) => {
        const updated = { ...prev, [id]: value };
        setIsFormValid(validateForm(updated));
        return updated;
      });
      return;
    }

    setFormData((prev) => {
      const updated = { ...prev, [id]: value };
      setIsFormValid(validateForm(updated));
      return updated;
    });
  };

  const handleSelectChange = (e) => {
    const { id, value } = e.target;
    const parsedValue = [
      "doctorId",
      "departmentId",
      "serviceCategory",
    ].includes(id)
      ? parseInt(value, 10) || ""
      : value;
    setFormData((prev) => {
      let updated = { ...prev, [id]: parsedValue };
      if (id === "departmentId") {
        updated = { ...updated, doctorId: "" };
        if (parsedValue) fetchDoctorData(parsedValue);
        else setDoctorData([]);
      }
      setIsFormValid(validateForm(updated));
      return updated;
    });
  };

  const handleRefresh = () => {
    setFilterDepartment("");
    setFilterDoctor("");
    setCurrentPage(1);
    fetchServiceOpdData(0);
  };

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                {showForm && <button className="btn-back" title="Back" onClick={resetForm}><i className="icofont-arrow-left"></i></button>}
                <h4 className="card-title p-1 mb-0 ps-0">OPD Service Master</h4>
              </div>
              <div className="d-flex justify-content-between align-items-center gap-2">
                {!showForm && (
                  <>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => {
                        setEditingService(null);
                        setIsFormValid(false);
                        setFormData({
                          baseTariff: "",
                          serviceCategory: "",
                          departmentId: "",
                          doctorId: "",
                          fromDate: "",
                          toDate: "",
                        });
                        setShowForm(true);
                      }}
                    >
                      <i className="mdi mdi-plus"></i> Add
                    </button>
                    <button className="btn btn-success btn-sm" onClick={handleRefresh}>
                      <i className="mdi mdi-refresh"></i> Show All
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="card-body">
              {!showForm ? (
                <>
                  <div className="row mb-3 align-items-end mb-4">
                    <div className="col-md-3">
                      <label className="form-label">Department</label>
                      <select
                        className="form-select"
                        value={filterDepartment}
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
                        value={filterDoctor}
                        onChange={handleDoctorFilterChange}
                        disabled={!filterDepartment}
                      >
                        <option value="">All Doctors</option>
                        {doctorData.map((doc) => (
                          <option
                            key={doc.userId}
                            value={doc.userId.toString()}
                          >
                            {doc.firstName} {doc.middleName} {doc.lastName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-3">
                      <button
                        className="btn btn-primary"
                        onClick={handleSearch}
                        disabled={loading || searchLoading}
                      >
                        {searchLoading ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            Searching...
                          </>
                        ) : (
                          <>
                            <i className="mdi mdi-magnify"></i> Search
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div
                    className="table-responsive packagelist"
                    style={{ position: "relative", minHeight: "150px" }}
                  >
                    {loading && (
                      <div
                        className="d-flex justify-content-center align-items-center"
                        style={{
                          position: "absolute",
                          inset: 0,
                          background: "rgba(255,255,255,0.7)",
                          zIndex: 1,
                        }}
                      >
                        <div
                          className="spinner-border text-primary"
                          role="status"
                        >
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    )}
                    <table className="table table-bordered table-hover align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Base Tariff</th>
                          <th>Service Category</th>
                          <th>Department</th>
                          <th>Doctor</th>
                          <th>From Date</th>
                          <th>To Date</th>
                          <th>Status</th>
                          <th className="text-center">Edit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {serviceOpdData.length > 0 ? (
                          serviceOpdData.map((item) => (
                            <tr key={item.id}>
                              <td>
                                {item.baseTariff !== undefined
                                  ? `₹${Number(item.baseTariff).toFixed(2)}`
                                  : "₹0.00"}
                              </td>
                              <td>{item.serviceCategory || "-"}</td>
                              <td>{item.departmentName || "-"}</td>
                              <td>
                                {[
                                  item.doctorFirstName,
                                  item.doctorMiddleName,
                                  item.doctorLastName,
                                ]
                                  .filter(Boolean)
                                  .join(" ") || "-"}
                              </td>
                              <td>
                                {item.fromDate
                                  ? new Date(item.fromDate).toLocaleDateString(
                                    "en-GB",
                                    {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                    },
                                  )
                                  : "-"}
                              </td>
                              <td>
                                {item.toDate
                                  ? new Date(item.toDate).toLocaleDateString(
                                    "en-GB",
                                    {
                                      day: "2-digit",
                                      month: "2-digit",
                                      year: "numeric",
                                    },
                                  )
                                  : "-"}
                              </td>
                              <td>
                                <div className="form-check form-switch">
                                  <label
                                    className="form-check-label ps-1"
                                    htmlFor={`switch-${item.id}`}
                                  >
                                    <input
                                      className="form-check-input me-0"
                                      type="checkbox"
                                      checked={item.status?.toLowerCase() === "y"}
                                      onChange={() =>
                                        handleSwitchChange(
                                          item.id,
                                          item.serviceName,
                                          item.status?.toLowerCase() === "y"
                                            ? "n"
                                            : "y",
                                        )
                                      }
                                      id={`switch-${item.id}`}
                                    />
                                    <span>
                                      {item.status?.toLowerCase() === "y"
                                        ? "Active"
                                        : "Deactivated"}
                                    </span>
                                  </label>
                                </div>
                              </td>
                              <td className="text-center">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleEdit(item)}
                                  disabled={
                                    item.status?.toLowerCase() !== "y" ||
                                    editingRowId !== null
                                  }
                                >
                                  {editingRowId === item.id ? (
                                    <span
                                      className="spinner-border spinner-border-sm"
                                      role="status"
                                      aria-hidden="true"
                                    ></span>
                                  ) : (
                                    <i className="fa fa-pencil"></i>
                                  )}
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="8" className="text-center">
                              No records found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {totalPages > 0 && (
                    <Pagination
                      totalItems={totalItems}
                      itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                      currentPage={currentPage}
                      onPageChange={handlePageChange}
                    />
                  )}
                </>
              ) : (
                <>
                  <form onSubmit={handleSave}>
                    <div className="row align-items-end mb-2">
                      <div className="col-md-3">
                        <label className="form-label">
                          Base Tariff <span className="text-danger">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          className="form-control"
                          id="baseTariff"
                          placeholder="Base Tariff"
                          onKeyDown={(e) => {
                            if (["-", "+", "e", "E"].includes(e.key))
                              e.preventDefault();
                          }}
                          onChange={handleInputChange}
                          value={formData.baseTariff}
                          required
                        />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label">
                          Service Category{" "}
                          <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="serviceCategory"
                          onChange={handleSelectChange}
                          value={formData.serviceCategory}
                          required
                        >
                          <option value="">Select Service Category</option>
                          {serviceCategoryData.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.serviceCatName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3">
                        <label className="form-label">
                          Department <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="departmentId"
                          onChange={handleSelectChange}
                          value={formData.departmentId}
                          required
                        >
                          <option value="">Select Department</option>
                          {departmentData.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                              {dept.departmentName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3">
                        <label className="form-label">
                          Doctor <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="doctorId"
                          onChange={handleSelectChange}
                          value={formData.doctorId}
                          required
                          disabled={!formData.departmentId || formLoading}
                        >
                          <option value="">Select Doctor</option>
                          {doctorData.map((doc) => (
                            <option key={doc.userId} value={doc.userId}>
                              {doc.firstName} {doc.middleName} {doc.lastName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3 mt-3">
                        <label className="form-label">
                          From Date <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          className="form-control"
                          id="fromDate"
                          onChange={handleInputChange}
                          value={formData.fromDate}
                          required
                        />
                      </div>
                      <div className="col-md-3 mt-3">
                        <label className="form-label">
                          To Date <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          className="form-control"
                          id="toDate"
                          onChange={handleInputChange}
                          value={formData.toDate}
                          required
                        />
                      </div>
                      <div className="col-md-3 mt-3">
                        <button
                          type="submit"
                          className={`btn me-2 ${editingService ? "btn-success" : "btn-primary"}`}
                          disabled={process || !isFormValid}
                        >
                          {process
                            ? "Processing..."
                            : editingService
                              ? "Update"
                              : "Save"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={resetForm}
                          disabled={process}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    {dateError && (
                      <div className="row">
                        <div className="col-md-12">
                          <p className="text-danger mb-0">{dateError}</p>
                        </div>
                      </div>
                    )}

                  </form>
                </>
              )}
              {popupMessage && (
                <Popup
                  message={popupMessage.message}
                  type={popupMessage.type}
                  onClose={popupMessage.onClose}
                />
              )}
              {confirmDialog.isOpen && (
                <div
                  className="modal d-block"
                  style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                  <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title">Confirm Status Change</h5>
                        <button
                          type="button"
                          className="btn-close"
                          onClick={() => handleConfirm(false)}
                        ></button>
                      </div>
                      <div className="modal-body">
                        <p className="mt-2" style={{ fontSize: "14px" }}>
                          Are you sure you want to{" "}
                          {confirmDialog.newStatus?.toLowerCase() === "y"
                            ? "activate"
                            : "deactivate"}{" "}
                          <strong>{confirmDialog.serviceName}</strong>?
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

export default OPDServiceMaster;
