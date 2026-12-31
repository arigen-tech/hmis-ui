import { useEffect, useState } from "react";
import LoadingScreen from "../../../Components/Loading";
import Popup from "../../../Components/popup";
import {
  MAS_COUNTRY,
  MAS_DISTRICT,
  MAS_HOSPITAL,
  MAS_STATE,
} from "../../../config/apiConfig";
import {
  getRequest,
  postRequest,
  putRequest,
} from "../../../service/apiService";
import Pagination, {
  DEFAULT_ITEMS_PER_PAGE,
} from "../../../Components/Pagination";
import {
  FETCH_HOSPITAL_ERR_MSG,
  DUPLICATE_HOSPITAL,
  UPDATE_HOSPITAL_SUCC_MSG,
  ADD_HOSPITAL_SUCC_MSG,
  FAIL_TO_SAVE_CHANGES,
  FAIL_TO_UPDATE_STS,
  FAILED_TO_LOAD_SELECTED_COUNTRY,
} from "../../../config/constants";

const HospitalMaster = () => {
  const [hospitals, setHospitals] = useState([]);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    hospitalId: null,
    newStatus: false,
  });
  const [formData, setFormData] = useState({
    hospitalCode: "",
    hospitalName: "",
    address: "",
    country: "",
    countryId: "",
    state: "",
    stateId: "",
    district: "",
    districtId: "",
    city: "",
    pincode: "",
    contactNumber1: "",
    contactNumber2: "",
    email: "",
    regCostApplicable: "",
    appCostApplicable: "",
    preConsultationAvailable: "",
    latitude: "",
    longitude: "",
    executive1Contact: "",
    executive2Contact: "",
    laboratoryBilling: "",
    radiologyBilling: "",

  });
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);
  const [popupMessage, setPopupMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filteredStates, setFilteredStates] = useState([]);
  const [filteredDistricts, setFilteredDistricts] = useState([]);

  const HOSPITAL_CODE_MAX_LENGTH = 8;
  const HOSPITAL_NAME_MAX_LENGTH = 30;
  const ADDRESS_MAX_LENGTH = 50;
  const PINCODE_MAX_LENGTH = 6;
  const CONTACT_NUMBER_MAX_LENGTH = 10;
  const EMAIL_MAX_LENGTH = 50;
  const LAT_LONG_MAX_LENGTH = 20;
  const EXECUTIVE_CONTACT_MAX_LENGTH = 15;

  useEffect(() => {
    fetchHospitals(0);
    fetchCountries(1);
  }, []);

  const fetchHospitals = async (flag = 0) => {
    try {
      setLoading(true);
      const response = await getRequest(`${MAS_HOSPITAL}/getAll/${flag}`);
      if (response && response.response) {
        setHospitals(response.response);
      }
    } catch (err) {
      console.error("Error fetching hospitals:", err);
      showPopup(FETCH_HOSPITAL_ERR_MSG, "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchCountries = async (flag = 1) => {
    try {
      const response = await getRequest(`${MAS_COUNTRY}/getAll/${flag}`);
      if (response && response.response) {
        setCountries(response.response);
      }
    } catch (err) {
      console.error("Error fetching countries:", err);
      showPopup(FETCH_HOSPITAL_ERR_MSG, "error");
    }
  };

  const fetchStatesByCountryId = async (countryId) => {
    try {
      setLoading(true);
      const response = await getRequest(
        `${MAS_STATE}/getByCountryId/${countryId}`,
      );
      if (response && response.response) {
        setFilteredStates(response.response);
      } else {
        console.error("Unexpected API response format:", response);
        setFilteredStates([]);
      }
    } catch (err) {
      console.error("Error fetching states by country:", err);
      showPopup(FAILED_TO_LOAD_SELECTED_COUNTRY, "error");
      setFilteredStates([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDistrictsByStateId = async (stateId) => {
    try {
      setLoading(true);
      const response = await getRequest(
        `${MAS_DISTRICT}/getByState/${stateId}`,
      );
      if (response && response.response) {
        setFilteredDistricts(response.response);
      } else {
        console.error("Unexpected API response format:", response);
        setFilteredDistricts([]);
      }
    } catch (err) {
      console.error("Error fetching districts by state:", err);
      showPopup("Failed to load districts for selected state", "error");
      setFilteredDistricts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const handleRefresh = () => {
    setSearchQuery("");
    setCurrentPage(1);
    fetchHospitals();
  };

  const filteredHospitals = hospitals.filter(
    (hospital) =>
      hospital.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.hospitalCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hospital.stateName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
  const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
  const currentItems = filteredHospitals.slice(indexOfFirst, indexOfLast);

  const handleCountryChange = (e) => {
    const selectedIndex = e.target.selectedIndex;
    const selectedOption = e.target.options[selectedIndex];
    const countryId = Number.parseInt(
      selectedOption.getAttribute("data-id"),
      10,
    );

    setFormData((prev) => ({
      ...prev,
      country: e.target.value,
      countryId: isNaN(countryId) ? null : countryId,
      state: "",
      stateId: "",
      district: "",
      districtId: "",
    }));

    if (!isNaN(countryId)) {
      fetchStatesByCountryId(countryId);
    }
  };

  const handleStateChange = (e) => {
    const selectedIndex = e.target.selectedIndex;
    const selectedOption = e.target.options[selectedIndex];
    const stateId = Number.parseInt(selectedOption.getAttribute("data-id"), 10);

    setFormData((prev) => ({
      ...prev,
      state: e.target.value,
      stateId: isNaN(stateId) ? null : stateId,
      district: "",
      districtId: "",
    }));

    if (!isNaN(stateId)) {
      fetchDistrictsByStateId(stateId);
    }
  };

  const handleDistrictChange = (e) => {
    const selectedIndex = e.target.selectedIndex;
    const selectedOption = e.target.options[selectedIndex];
    const districtId = Number.parseInt(
      selectedOption.getAttribute("data-id"),
      10,
    );

    setFormData((prev) => ({
      ...prev,
      district: e.target.value,
      districtId: isNaN(districtId) ? null : districtId,
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => {
      const updatedFormData = {
        ...prevData,
        [name]: value,
      };

      const isValid =
        (updatedFormData.hospitalCode || "").trim() !== "" &&
        (updatedFormData.hospitalName || "").trim() !== "" &&
        (updatedFormData.address || "").trim() !== "" &&
        (updatedFormData.countryId || "") !== "" &&
        (updatedFormData.stateId || "") !== "" &&
        (updatedFormData.city || "").trim() !== "" &&
        (updatedFormData.regCostApplicable || "").trim() !== "" &&
        (updatedFormData.appCostApplicable || "").trim() !== "" &&
        (updatedFormData.preConsultationAvailable || "").trim() !== "" &&
        (updatedFormData.laboratoryBilling || "").trim() !== "" &&
        (updatedFormData.radiologyBilling || "").trim() !== "";

      setIsFormValid(isValid);
      return updatedFormData;
    });
  };

  const handleEdit = (hospital) => {
    const regCostValue = hospital.regCostApplicable === "y" ? "Yes" : "No";
    const appCostValue = hospital.appCostApplicable === "y" ? "Yes" : "No";
    const preConsultationValue =
      hospital.preConsultationAvailable === "y" ? "Yes" : "No";
    const labBillingValue = hospital.labStatus === "y" ? "Yes" : "No";
    const radBillingValue = hospital.radioStatus === "y" ? "Yes" : "No";

    setEditingHospital(hospital);

    setFormData({
      hospitalCode: hospital.hospitalCode,
      hospitalName: hospital.hospitalName,
      address: hospital.address,
      country: hospital.countryName,
      countryId: hospital.countryId,
      state: hospital.stateName,
      stateId: hospital.stateId,
      district: hospital.districtName,
      districtId: hospital.districtId,
      city: hospital.city,
      pincode: hospital.pinCode || "",
      contactNumber1: hospital.contactNumber || "",
      contactNumber2: hospital.contactNumber2 || "",
      email: hospital.email,
      regCostApplicable: regCostValue,
      appCostApplicable: appCostValue,
      preConsultationAvailable: preConsultationValue,
      latitude: hospital.latitude || "",
      longitude: hospital.longitude || "",
      executive1Contact: hospital.executive1Contact || "",
      executive2Contact: hospital.executive2Contact || "",
      laboratoryBilling: labBillingValue,
      radiologyBilling: radBillingValue,
    });

    if (hospital.countryId) {
      fetchStatesByCountryId(hospital.countryId);
    }
    if (hospital.stateId) {
      fetchDistrictsByStateId(hospital.stateId);
    }

    setIsFormValid(true);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      hospitalCode: "",
      hospitalName: "",
      address: "",
      country: "",
      countryId: "",
      state: "",
      stateId: "",
      district: "",
      districtId: "",
      city: "",
      pincode: "",
      contactNumber1: "",
      contactNumber2: "",
      email: "",
      regCostApplicable: "",
      appCostApplicable: "",
      preConsultationAvailable: "",
      latitude: "",
      longitude: "",
      executive1Contact: "",
      executive2Contact: "",
      laboratoryBilling: "",
      radiologyBilling: "",
    });

    setEditingHospital(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    //setLoading(true);

    if (!isFormValid) {
      setLoading(false);
      return;
    }

    try {

      // Duplicate check
      const isDuplicate = hospitals.some(
        (hospital) =>
          hospital.id !== (editingHospital ? editingHospital.id : null) &&
          (
            hospital.hospitalCode?.trim().toLowerCase() ===
            formData.hospitalCode.trim().toLowerCase() ||
            hospital.hospitalName?.trim().toLowerCase() ===
            formData.hospitalName.trim().toLowerCase() ||
            hospital.email?.trim().toLowerCase() ===
            formData.email.trim().toLowerCase()
          )
      );

      if (isDuplicate) {
        showPopup(DUPLICATE_HOSPITAL, "error");
        setLoading(false);
        return;
      }

      const regCostValue =
        formData.regCostApplicable === "Yes" ? "y" : "n";

      const appCostValue =
        formData.appCostApplicable === "Yes" ? "y" : "n";

      const preConsultationValue =
        formData.preConsultationAvailable === "Yes" ? "y" : "n";

      const labBillingValue =
        formData.laboratoryBilling === "Yes" ? "y" : "n";

      const radBillingValue =
        formData.radiologyBilling === "Yes" ? "y" : "n";

      // Payload
      const payload = {
        hospitalCode: formData.hospitalCode.trim(),
        hospitalName: formData.hospitalName.trim(),
        address: formData.address.trim(),
        countryId: formData.countryId,
        stateId: formData.stateId,
        districtId: formData.districtId,
        city: formData.city.trim(),
        pinCode: formData.pincode.trim(),
        contactNumber: formData.contactNumber1.trim(),
        contactNumber2: formData.contactNumber2.trim(),
        email: formData.email.trim(),
        regCostApplicable: regCostValue,
        appCostApplicable: appCostValue,
        preConsultationAvailable: preConsultationValue,
        latitude: formData.latitude
          ? parseFloat(formData.latitude)
          : null,
        longitude: formData.longitude
          ? parseFloat(formData.longitude)
          : null,
        executive1Contact: formData.executive1Contact.trim(),
        executive2Contact: formData.executive2Contact.trim(),
        labStatus: labBillingValue,
        radioStatus: radBillingValue,
      };

      let response;

      if (editingHospital) {

        payload.status = editingHospital.status;

        response = await putRequest(
          `${MAS_HOSPITAL}/updateById/${editingHospital.id}`,
          payload
        );

        if (response.status === 200) {
          setPopupMessage({
            message: UPDATE_HOSPITAL_SUCC_MSG,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              setShowForm(false);
              fetchHospitals();
            },
          });
        } else {
          throw new Error(response.message || "Update failed");
        }

      } else {

        payload.status = "y";

        response = await postRequest(
          `${MAS_HOSPITAL}/create`,
          payload
        );

        if (response.status === 201 || response.status === 200) {
          setPopupMessage({
            message: ADD_HOSPITAL_SUCC_MSG,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              setShowForm(false);
            },
          });
        } else {
          throw new Error(response.message || "Save failed");
        }
      }

    } catch (error) {
      console.error("Error saving hospital:", error);

      showPopup(
        error.response?.data?.message || FAIL_TO_SAVE_CHANGES,
        "error"
      );

    } finally {
      //setLoading(false);
    }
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
  };

  const handleSwitchChange = (id, newStatus) => {
    setConfirmDialog({ isOpen: true, hospitalId: id, newStatus });
  };
  const [saving, setSaving] = useState(false);

  const handleConfirm = async (confirmed) => {
    if (confirmed && confirmDialog.hospitalId !== null) {
      setSaving(true);

      try {
        const response = await putRequest(
          `${MAS_HOSPITAL}/status/${confirmDialog.hospitalId}?status=${confirmDialog.newStatus}`
        );

        if (response && response.status === 200) {
          setPopupMessage({
            message: `Hospital "${confirmDialog.hospitalName
              }" ${confirmDialog.newStatus?.toLowerCase() === "y"
                ? "activated"
                : "deactivated"
              } successfully!`,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              fetchHospitals();
              setCurrentPage(1);
            },
          });
        } else {
          throw new Error(
            response.message || "Failed to update status"
          );
        }
      } catch (error) {
        console.error("Error updating hospital status:", error);
        showPopup(FAIL_TO_UPDATE_STS, "error");
      } finally {
        setSaving(false);
      }
    }

    setConfirmDialog({
      isOpen: false,
      hospitalId: null,
      newStatus: "",
      hospitalName: "",
    });
  };

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                {showForm && <button className="btn-back" title="Back" onClick={() => setShowForm(false)}><i className="icofont-arrow-left"></i></button>}
                <h4 className="card-title p-1 mb-0 ps-0">Hospital Master</h4>
              </div>
              <div className="d-flex justify-content-between align-items-center">
                {!showForm ? (
                  <form
                    className="d-inline-block searchform me-2"
                    role="search"
                  >
                    <div className="input-group searchinput">
                      <input
                        type="search"
                        className="form-control"
                        placeholder="Search"
                        aria-label="Search"
                        value={searchQuery}
                        onChange={handleSearchChange}
                      />
                      <span className="input-group-text" id="search-icon">
                        <i className="fa fa-search"></i>
                      </span>
                    </div>
                  </form>
                ) : ""}

                <div className="d-flex align-items-center">
                  {!showForm ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-success btn-sm me-2"
                        onClick={() => {
                          setEditingHospital(null);
                          setFormData({
                            hospitalCode: "",
                            hospitalName: "",
                            address: "",
                            country: "",
                            countryId: "",
                            state: "",
                            stateId: "",
                            district: "",
                            districtId: "",
                            city: "",
                            pincode: "",
                            contactNumber1: "",
                            contactNumber2: "",
                            email: "",
                            regCostApplicable: "",
                            appCostApplicable: "",
                            preConsultationAvailable: "",
                            latitude: "",
                            longitude: "",
                            executive1Contact: "",
                            executive2Contact: "",
                            laboratoryBilling: "",
                            radiologyBilling: "",

                          });
                          setIsFormValid(false);
                          setShowForm(true);
                        }}
                      >
                        <i className="mdi mdi-plus"></i> Add
                      </button>
                      <button
                        type="button"
                        className="btn btn-success me-2 btn-sm"
                        onClick={handleRefresh}
                      >
                        <i className="mdi mdi-refresh"></i> Show All
                      </button>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                      >
                        <i className="mdi mdi-file-export d-sm-inlined-sm-inline ms-1"></i>{" "}
                        Generate Report
                      </button>
                    </>
                  ) : ""}
                </div>
              </div>
            </div>
            <div className="card-body">
              {loading ? (
                <LoadingScreen />
              ) : !showForm ? (
                <>
                  <div className="table-responsive packagelist">
                    <table className="table table-bordered table-hover align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Hospital Code</th>
                          <th>Hospital Name</th>
                          <th>State</th>
                          <th>City</th>
                          <th>Registration Cost</th>
                          <th>Appointment Cost</th>
                          <th>Pre Consultation</th>
                          <th>Status</th>
                          <th className="text-center">Edit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems.length > 0 ? (
                          currentItems.map((hospital) => (
                            <tr key={hospital.id}>
                              <td>{hospital.hospitalCode}</td>
                              <td>{hospital.hospitalName}</td>
                              <td>{hospital.stateName}</td>
                              <td>{hospital.city}</td>
                              <td>
                                {hospital.regCostApplicable === "y"
                                  ? "Yes"
                                  : "No"}
                              </td>
                              <td>
                                {hospital.appCostApplicable === "y"
                                  ? "Yes"
                                  : "No"}
                              </td>
                              <td>
                                {hospital.preConsultationAvailable === "y"
                                  ? "Yes"
                                  : "No"}
                              </td>
                              <td>
                                <div className="form-check form-switch">
                                  <label
                                    className="form-check-label px-0 ps-1"
                                    htmlFor={`switch-${hospital.id}`}
                                  >
                                    <input
                                      className="form-check-input me-0"
                                      type="checkbox"
                                      checked={hospital.status?.toLowerCase() === "y"}
                                      onChange={() =>
                                        handleSwitchChange(
                                          hospital.id,
                                          hospital.status?.toLowerCase() === "y" ? "n" : "y",
                                        )
                                      }
                                      id={`switch-${hospital.id}`}
                                    />
                                    <span>{hospital.status?.toLowerCase() === "y"
                                      ? "Active"
                                      : "Deactivated"}</span>
                                  </label>
                                </div>
                              </td>
                              <td className="text-center">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleEdit(hospital)}
                                  disabled={hospital.status?.toLowerCase() !== "y"}
                                >
                                  <i className="fa fa-pencil"></i>
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={9} className="text-center">
                              No hospitals found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {/* PAGINATION USING REUSABLE COMPONENT */}
                  {filteredHospitals.length > 0 && (
                    <Pagination
                      totalItems={filteredHospitals.length}
                      itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                      currentPage={currentPage}
                      onPageChange={setCurrentPage}
                    />
                  )}
                </>
              ) : (
                <form onSubmit={handleSave}>
                  <div className="">
                    <div className="row g-3 align-items-center">
                      <div className="col-md-3">
                        <label htmlFor="hospitalCode" className="form-label">
                          Hospital Code <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="hospitalCode"
                          name="hospitalCode"
                          value={formData.hospitalCode}
                          onChange={handleInputChange}
                          placeholder="Enter hospital code"
                          maxLength={HOSPITAL_CODE_MAX_LENGTH}
                          required
                        />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="hospitalName" className="form-label">
                          Hospital Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="hospitalName"
                          name="hospitalName"
                          value={formData.hospitalName}
                          onChange={handleInputChange}
                          placeholder="Enter hospital name"
                          maxLength={HOSPITAL_NAME_MAX_LENGTH}
                          required
                        />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="address" className="form-label">
                          Address <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="address"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="Enter address"
                          maxLength={ADDRESS_MAX_LENGTH}
                          required
                        />
                      </div>
                      {/* Country Select */}
                      <div className="col-md-3">
                        <label htmlFor="country" className="form-label">
                          Country <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="country"
                          name="country"
                          value={formData.country}
                          onChange={handleCountryChange}
                          required
                        >
                          <option value="">Select Country</option>
                          {countries.map((country) => (
                            <option
                              key={country.id}
                              value={country.countryName}
                              data-id={country.id}
                            >
                              {country.countryName}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* State Select */}
                      <div className="col-md-3">
                        <label htmlFor="state" className="form-label">
                          State <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="state"
                          name="state"
                          value={formData.state}
                          onChange={handleStateChange}
                          required
                        >
                          <option value="">Select State</option>
                          {filteredStates.map((state) => (
                            <option
                              key={state.id}
                              value={state.stateName}
                              data-id={state.id}
                            >
                              {state.stateName}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* District Select */}
                      <div className="col-md-3">
                        <label htmlFor="district" className="form-label">
                          District
                        </label>
                        <select
                          className="form-select"
                          id="district"
                          name="district"
                          value={formData.district}
                          onChange={handleDistrictChange}
                        >
                          <option value="">Select District</option>
                          {filteredDistricts.map((district) => (
                            <option
                              key={district.id}
                              value={district.districtName}
                              data-id={district.id}
                            >
                              {district.districtName}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label htmlFor="city" className="form-label">
                          City <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          placeholder="Enter city"
                          required
                        />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="pincode" className="form-label">
                          Pin Code
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="pincode"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          placeholder="Enter pincode"
                          maxLength={PINCODE_MAX_LENGTH}
                          onInput={(e) =>
                            (e.target.value = e.target.value.replace(/\D/g, ""))
                          }
                        />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="contactNumber1" className="form-label">
                          Contact Number 1
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="contactNumber1"
                          name="contactNumber1"
                          value={formData.contactNumber1}
                          onChange={handleInputChange}
                          placeholder="Enter contact number"
                          maxLength={CONTACT_NUMBER_MAX_LENGTH}
                          onInput={(e) =>
                            (e.target.value = e.target.value.replace(/\D/g, ""))
                          }
                        />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="contactNumber2" className="form-label">
                          Contact Number 2
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="contactNumber2"
                          name="contactNumber2"
                          value={formData.contactNumber2}
                          onChange={handleInputChange}
                          placeholder="Enter alternate contact number"
                          maxLength={CONTACT_NUMBER_MAX_LENGTH}
                          onInput={(e) =>
                            (e.target.value = e.target.value.replace(/\D/g, ""))
                          }
                        />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="email" className="form-label">
                          Email
                        </label>
                        <input
                          type="email"
                          className="form-control"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Enter email address"
                          maxLength={EMAIL_MAX_LENGTH}
                        />
                      </div>
                      {/* Registration Cost */}
                      <div className="col-md-3">
                        <label
                          htmlFor="regCostApplicable"
                          className="form-label"
                        >
                          Registration Cost{" "}
                          <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="regCostApplicable"
                          name="regCostApplicable"
                          value={formData.regCostApplicable}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label
                          htmlFor="appCostApplicable"
                          className="form-label"
                        >
                          Appointment Cost{" "}
                          <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="appCostApplicable"
                          name="appCostApplicable"
                          value={formData.appCostApplicable}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                      <div className="col-md-3">
                        <label
                          htmlFor="preConsultationAvailable"
                          className="form-label"
                        >
                          Pre-Consultation Available{" "}
                          <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="preConsultationAvailable"
                          name="preConsultationAvailable"
                          value={formData.preConsultationAvailable}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="latitude" className="form-label">
                          Latitude
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="latitude"
                          name="latitude"
                          value={formData.latitude}
                          onChange={handleInputChange}
                          placeholder="Enter latitude"
                          maxLength={LAT_LONG_MAX_LENGTH}
                        />
                      </div>
                      <div className="col-md-3">
                        <label htmlFor="longitude" className="form-label">
                          Longitude
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="longitude"
                          name="longitude"
                          value={formData.longitude}
                          onChange={handleInputChange}
                          placeholder="Enter longitude"
                          maxLength={LAT_LONG_MAX_LENGTH}
                        />
                      </div>
                      <div className="col-md-3">
                        <label
                          htmlFor="executive1Contact"
                          className="form-label"
                        >
                          Executive 1 Contact
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="executive1Contact"
                          name="executive1Contact"
                          value={formData.executive1Contact}
                          onChange={handleInputChange}
                          placeholder="Enter executive 1 contact"
                          maxLength={EXECUTIVE_CONTACT_MAX_LENGTH}
                          onInput={(e) =>
                            (e.target.value = e.target.value.replace(/\D/g, ""))
                          }
                        />
                      </div>

                      {/* Executive 2 Contact */}
                      <div className="col-md-3">
                        <label
                          htmlFor="executive2Contact"
                          className="form-label"
                        >
                          Executive 2 Contact
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          id="executive2Contact"
                          name="executive2Contact"
                          value={formData.executive2Contact}
                          onChange={handleInputChange}
                          placeholder="Enter executive 2 contact"
                          maxLength={EXECUTIVE_CONTACT_MAX_LENGTH}
                          onInput={(e) =>
                            (e.target.value = e.target.value.replace(/\D/g, ""))
                          }
                        />
                      </div>

                      {/* Laboratory Billing */}
                      <div className="col-md-3">
                        <label htmlFor="laboratoryBilling" className="form-label">
                          Laboratory Billing <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="laboratoryBilling"
                          name="laboratoryBilling"
                          value={formData.laboratoryBilling}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>

                      {/* Radiology Billing */}
                      <div className="col-md-3">
                        <label htmlFor="radiologyBilling" className="form-label">
                          Radiology Billing <span className="text-danger">*</span>
                        </label>
                        <select
                          className="form-select"
                          id="radiologyBilling"
                          name="radiologyBilling"
                          value={formData.radiologyBilling}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select</option>
                          <option value="Yes">Yes</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                    <div className="d-flex justify-content-end mt-4">
                      <button
                        type="submit"
                        className={`btn me-2 ${editingHospital ? "btn-success" : "btn-primary"}`}
                        disabled={!isFormValid}
                      >
                        {editingHospital ? "Update" : "Save"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowForm(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
      {popupMessage && (
        <Popup
          message={popupMessage.message}
          type={popupMessage.type}
          onClose={popupMessage.onClose}
        />
      )}
      {confirmDialog.isOpen && (
        <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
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
                  {confirmDialog.newStatus?.toLowerCase() === "y" ? "activate" : "deactivate"}{" "}
                  <strong>
                    {
                      hospitals.find(
                        (hospital) => hospital.id === confirmDialog.hospitalId,
                      )?.hospitalName
                    }
                  </strong>
                  ?
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleConfirm(false)}
                >
                  No
                </button>
                <button
                  type="button"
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
  );
};

export default HospitalMaster;