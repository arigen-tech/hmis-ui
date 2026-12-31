import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import axios from "axios";
import { API_HOST, MAS_BLOODGROUP } from "../../../config/apiConfig";
import LoadingScreen from "../../../Components/Loading";
import { postRequest, putRequest, getRequest } from "../../../service/apiService"
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import {
  FETCH_BLOOD_GROUP_ERR_MSG, DUPLICATE_BLOOD_GROUP_MSG, UPDATE_BLOOD_GROUP_SUCC_MSG, ADD_BLOOD_GROUP_SUCC_MSG, FAIL_TO_SAVE_CHANGES
  , FAIL_TO_UPDATE_STS, INVALID_BLOOD_GROUP_ID
} from "../../../config/constants";

const BloodGroupMaster = () => {
  const [bloodGroups, setBloodGroups] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, bloodGroupId: null, newStatus: false });
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    bloodGroupCode: "",
    bloodGroupName: "",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [editingBloodGroup, setEditingBloodGroup] = useState(null);
  const [popupMessage, setPopupMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const BLOOD_NAME_MAX_LENGTH = 30;
  const BLOOD_CODE_MAX_LENGTH = 8;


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

  useEffect(() => {
    fetchBloodGroups(0);
  }, []);

  const fetchBloodGroups = async (flag = 0) => {
    try {
      setLoading(true);
      const response = await getRequest(`${MAS_BLOODGROUP}/getAll/${flag}`);

      if (response && response.response) {
        setBloodGroups(response.response);
      }
    } catch (err) {
      console.error("Error fetching blood groups data:", err);
      showPopup(FETCH_BLOOD_GROUP_ERR_MSG, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredBloodGroups = (bloodGroups || [])
    .filter(Boolean)
    .filter((bloodGroup) => {
      const name = bloodGroup?.bloodGroupName || "";
      const code = bloodGroup?.bloodGroupCode || "";

      return (
        name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        code.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const indexOfLastItem = currentPage * DEFAULT_ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - DEFAULT_ITEMS_PER_PAGE;
  const currentItems = filteredBloodGroups.slice(indexOfFirstItem, indexOfLastItem);

  const handleEdit = (bloodGroup) => {
    setEditingBloodGroup(bloodGroup);
    setFormData({
      bloodGroupCode: bloodGroup.bloodGroupCode,
      bloodGroupName: bloodGroup.bloodGroupName,
    });
    setIsFormValid(true);
    setShowForm(true);
  };


  const resetForm = () => {
    setFormData({
      bloodGroupCode: "",
      bloodGroupName: "",
    });

    setEditingBloodGroup(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    //setLoading(true);

    if (!isFormValid) {
      setLoading(false);
      return;
    }

    try {

      const payload = {
        bloodGroupCode: formData.bloodGroupCode.trim(),
        bloodGroupName: formData.bloodGroupName.trim(),
      };

      // Duplicate check
      const isDuplicate = bloodGroups.some(
        (group) =>
          group.bloodGroupId !==
          (editingBloodGroup
            ? editingBloodGroup.bloodGroupId
            : null) &&
          (
            group.bloodGroupCode?.trim().toLowerCase() ===
            formData.bloodGroupCode.trim().toLowerCase() ||
            group.bloodGroupName?.trim().toLowerCase() ===
            formData.bloodGroupName.trim().toLowerCase()
          )
      );

      if (isDuplicate) {
        showPopup(DUPLICATE_BLOOD_GROUP_MSG, "error");
        setLoading(false);
        return;
      }

      let response;

      if (editingBloodGroup) {

        payload.status = editingBloodGroup.status;

        response = await putRequest(
          `${MAS_BLOODGROUP}/updateById/${editingBloodGroup.bloodGroupId}`,
          payload
        );

        if (response.status === 200) {
          setPopupMessage({
            message: UPDATE_BLOOD_GROUP_SUCC_MSG,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              setShowForm(false);
            },
          });
        } else {
          throw new Error(response.message || "Update failed");
        }

      } else {

        payload.status = "y";

        response = await postRequest(
          `${MAS_BLOODGROUP}/create`,
          payload
        );

        if (response.status === 201 || response.status === 200) {
          setPopupMessage({
            message: ADD_BLOOD_GROUP_SUCC_MSG,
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
      console.error("Error saving blood group:", error);

      showPopup(
        error.response?.data?.message || FAIL_TO_SAVE_CHANGES,
        "error"
      );

    } finally {
      //setLoading(false);
    }
  };

  const handleSwitchChange = (id, newStatus) => {
    setConfirmDialog({
      isOpen: true,
      bloodGroupId: id,
      newStatus,
    });
  };

  const [saving, setSaving] = useState(false);

  const handleConfirm = async (confirmed) => {
    if (confirmed && confirmDialog.bloodGroupId !== null) {
      setSaving(true);

      try {
        const response = await putRequest(
          `${MAS_BLOODGROUP}/status/${confirmDialog.bloodGroupId}?status=${confirmDialog.newStatus}`
        );

        if (response && response.status === 200) {
          setPopupMessage({
            message: `Blood group "${confirmDialog.name
              }" ${confirmDialog.newStatus?.toLowerCase() === "y"
                ? "activated"
                : "deactivated"
              } successfully!`,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              fetchBloodGroups();
              setCurrentPage(1);
            },
          });
        } else {
          throw new Error(
            response.message || "Failed to update blood group status"
          );
        }
      } catch (err) {
        console.error("Error updating blood group status:", err);
        showPopup(FAIL_TO_UPDATE_STS, "error");
      } finally {
        setSaving(false);
      }
    }

    setConfirmDialog({
      isOpen: false,
      bloodGroupId: null,
      newStatus: "",
      name: "",
    });
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;

    const updated = {
      ...formData,
      [id]: value,
    };

    setFormData(updated);

    setIsFormValid(
      updated.bloodGroupCode.trim() !== "" &&
      updated.bloodGroupName.trim() !== ""
    );
  };

  const handleRefresh = () => {
    setSearchQuery("");
    setCurrentPage(1);
    fetchBloodGroups();
  };

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                {showForm && <button className="btn-back" title="Back" onClick={() => setShowForm(false)}><i className="icofont-arrow-left"></i></button>}
                <h4 className="card-title p-1 mb-0 ps-0">Blood Group Master</h4>
              </div>

              <div className="d-flex justify-content-between align-items-center">
                {!showForm ? (
                  <form className="d-inline-block searchform me-2" role="search">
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
                          setEditingBloodGroup(null);
                          setFormData({ bloodGroupCode: "", bloodGroupName: "" });
                          setIsFormValid(false);
                          setShowForm(true);
                        }}
                      >
                        <i className="mdi mdi-plus"></i> Add
                      </button>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={handleRefresh}
                      >
                        <i className="mdi mdi-refresh"></i> Show All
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
                          <th>Blood Code</th>
                          <th>Blood Name</th>
                          <th>Status</th>
                          <th className="text-center">Edit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems.length > 0 ? (
                          currentItems.map((bloodGroup) => (
                            <tr key={bloodGroup.bloodGroupId}>
                              <td>{bloodGroup.bloodGroupCode}</td>
                              <td>{bloodGroup.bloodGroupName}</td>
                              <td>
                                <div className="form-check form-switch">
                                  <label
                                    className="form-check-label px-0 ps-1"
                                    htmlFor={`switch-${bloodGroup.bloodGroupId}`}
                                  >
                                    <input
                                      className="form-check-input me-0"
                                      type="checkbox"
                                      checked={bloodGroup.status?.toLowerCase() === "y"}
                                      onChange={() => handleSwitchChange(bloodGroup.bloodGroupId, bloodGroup.status?.toLowerCase() === "y" ? "n" : "y")}
                                      id={`switch-${bloodGroup.bloodGroupId}`}
                                    />
                                    <span>{bloodGroup.status?.toLowerCase() === "y" ? "Active" : "Deactivated"}</span>
                                  </label>
                                </div>
                              </td>
                              <td className="text-center">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleEdit(bloodGroup)}
                                  disabled={bloodGroup.status?.toLowerCase() !== "y"}
                                >
                                  <i className="fa fa-pencil"></i>
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="text-center">No blood group data found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {/* PAGINATION USING REUSABLE COMPONENT */}
                  {filteredBloodGroups.length > 0 && (
                    <Pagination
                      totalItems={filteredBloodGroups.length}
                      itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                      currentPage={currentPage}
                      onPageChange={setCurrentPage}
                    />
                  )}
                </>
              ) : (
                <form onSubmit={handleSave}>
                  <div className="row align-items-end mb-2">
                    <div className="col-md-3">
                      <label className="form-label">Blood Group Code <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        className="form-control"
                        id="bloodGroupCode"
                        name="bloodGroupCode"
                        value={formData.bloodGroupCode}
                        onChange={handleInputChange}
                        maxLength={BLOOD_CODE_MAX_LENGTH}
                        required
                        disabled={!!editingBloodGroup}
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label">Blood Group Name <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        className="form-control"
                        id="bloodGroupName"
                        name="bloodGroupName"
                        placeholder="Blood Group Name"
                        value={formData.bloodGroupName}
                        onChange={handleInputChange}
                        maxLength={BLOOD_NAME_MAX_LENGTH}
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <button type="submit" className={`btn me-2 ${editingBloodGroup ? "btn-success" : "btn-primary"}`} disabled={!isFormValid}>
                        {editingBloodGroup ? "Update" : "Save"}
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}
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
                        <button type="button" className="btn-close" onClick={() => handleConfirm(false)}></button>
                      </div>
                      <div className="modal-body">
                        <p className="mt-2" style={{ fontSize: "14px" }}>
                          Are you sure you want to {confirmDialog.newStatus?.toLowerCase() === "y" ? "activate" : "deactivate"}{" "}
                          <strong>{bloodGroups.find((group) => group.bloodGroupId === confirmDialog.bloodGroupId)?.bloodGroupName}</strong>?
                        </p>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={() => handleConfirm(false)}>No</button>
                        <button type="button" className="btn btn-primary" onClick={() => handleConfirm(true)}>Yes</button>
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

export default BloodGroupMaster;