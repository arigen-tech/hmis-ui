import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import axios from "axios";
import { API_HOST, MAS_RELATION } from "../../../config/apiConfig";
import LoadingScreen from "../../../Components/Loading"
import { postRequest, putRequest, getRequest } from "../../../service/apiService"
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import {
  FETCH_RELATIONSHIP_ERR_MSG,
  UPDATE_RELATIONSHIP_SUCC_MSG,
  ADD_RELATIONSHIP_SUCC_MSG,
  DUPLICATE_RELATION_CODE_NAME,
  FAIL_TO_SAVE_CHANGES,
  FAIL_TO_UPDATE_STS
} from "../../../config/constants";

const Relationmaster = () => {
  const [relationData, setRelationData] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, relationId: null, newStatus: false });
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    relationName: "",
    code: "",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingRelation, setEditingRelation] = useState(null);
  const [popupMessage, setPopupMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const RELATION_NAME_MAX_LENGTH = 30;
  const RELATION_CODE_MAX_LENGTH = 30;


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
    fetchRelationData(0);
  }, []);

  const fetchRelationData = async (flag = 0) => {
    try {
      setLoading(true);
      const response = await getRequest(`${MAS_RELATION}/getAll/${flag}`);

      if (response && response.response) {

        const transformedData = response.response.map((relation) => ({
          id: relation.id,
          relationName: relation.relationName,
          code: relation.code,
          status: relation.status,
        }));

        setRelationData(transformedData);
      }
    } catch (err) {
      console.error("Error fetching relation data:", err);
      showPopup(FETCH_RELATIONSHIP_ERR_MSG, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const filteredRelationData = relationData.filter(
    (relation) =>
      relation.relationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      relation.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const indexOfLastItem = currentPage * DEFAULT_ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - DEFAULT_ITEMS_PER_PAGE;
  const currentItems = filteredRelationData.slice(indexOfFirstItem, indexOfLastItem);

  const handleEdit = (relation) => {
    setEditingRelation(relation);
    setFormData({
      relationName: relation.relationName,
      code: relation.code,
    });
    setIsFormValid(true);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      relationName: "",
      code: "",
    });

    setEditingRelation(null);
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
        relationName: formData.relationName.trim(),
        code: formData.code.trim(),
      };

      // For new record only
      if (!editingRelation) {
        payload.status = "y";
      } else {
        payload.id = editingRelation.id;
        payload.status = editingRelation.status;
      }

      let response;

      if (editingRelation) {

        response = await putRequest(
          `${MAS_RELATION}/updateById/${editingRelation.id}`,
          payload
        );

        if (response.status === 200) {
          setPopupMessage({
            message: UPDATE_RELATIONSHIP_SUCC_MSG,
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

        const isDuplicate = relationData.some(
          (relation) =>
            relation.relationName.trim().toLowerCase() ===
            formData.relationName.trim().toLowerCase() ||
            relation.code.trim().toLowerCase() ===
            formData.code.trim().toLowerCase()
        );

        if (isDuplicate) {
          showPopup(DUPLICATE_RELATION_CODE_NAME, "error");
          //setLoading(false);
          return;
        }

        response = await postRequest(
          `${MAS_RELATION}/create`,
          payload
        );

        if (response.status === 201 || response.status === 200) {
          setPopupMessage({
            message: ADD_RELATIONSHIP_SUCC_MSG,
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
      console.error("Save error:", error);

      showPopup(
        error.response?.data?.message || FAIL_TO_SAVE_CHANGES,
        "error"
      );

    } finally {
      setLoading(false);
    }
  };

  const handleSwitchChange = (id, newStatus) => {
    setConfirmDialog({ isOpen: true, relationId: id, newStatus });
  };
  const [saving, setSaving] = useState(false);

  const handleConfirm = async (confirmed) => {
    if (confirmed && confirmDialog.relationId !== null) {
      setSaving(true);

      try {
        const response = await putRequest(
          `${MAS_RELATION}/status/${confirmDialog.relationId}?status=${confirmDialog.newStatus}`
        );

        if (response && response.status === 200) {
          setPopupMessage({
            message: `Relation "${confirmDialog.name
              }" ${confirmDialog.newStatus?.toLowerCase() === "y"
                ? "activated"
                : "deactivated"
              } successfully!`,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              resetForm();
              fetchRelationData();
              setCurrentPage(1);
            },
          });
        } else {
          throw new Error(
            response.message || "Failed to update relation status"
          );
        }
      } catch (err) {
        console.error("Status update error:", err);
        showPopup(FAIL_TO_UPDATE_STS, "error");
      } finally {
        setSaving(false);
      }
    }

    setConfirmDialog({
      isOpen: false,
      relationId: null,
      newStatus: "",
      name: "",
    });
  };
  const handleInputChange = (e) => {
    const { id, value } = e.target;

    setFormData((prevData) => {
      const updatedData = { ...prevData, [id]: value };


      if (id === "relationName" || id === "code") {
        setIsFormValid(
          (updatedData.relationName?.trim() || "") !== "" &&
          (updatedData.code?.trim() || "") !== ""
        );
      }

      return updatedData;
    });
  };


  const handleRefresh = () => {
    setSearchQuery("");
    setCurrentPage(1);
    fetchRelationData();
  };

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                {showForm && <button className="btn-back" title="Back" onClick={() => setShowForm(false)}><i className="icofont-arrow-left"></i></button>}
                <h4 className="card-title p-1 mb-0 ps-0">Relation Master</h4>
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
                ) : (
                  <></>
                )}
                <div className="d-flex align-items-center">
                  {!showForm ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-success btn-sm me-2"
                        onClick={() => {
                          setEditingRelation(null);
                          setFormData({ relationName: "", code: "" });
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
                          <th> Relation Code</th>
                          <th>Relation Name</th>
                          <th>Status</th>
                          <th className="text-center">Edit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems.length > 0 ? (
                          currentItems.map((relation) => (
                            <tr key={relation.id}>
                              <td>{relation.code}</td>
                              <td>{relation.relationName}</td>
                              <td>
                                <div className="form-check form-switch">
                                  <label
                                    className="form-check-label px-0 ps-1"
                                    htmlFor={`switch-${relation.id}`}
                                  >
                                    <input
                                      className="form-check-input me-0"
                                      type="checkbox"
                                      checked={relation.status?.toLowerCase() === "y"}
                                      onChange={() => handleSwitchChange(relation.id, relation.status?.toLowerCase() === "y" ? "n" : "y")}
                                      id={`switch-${relation.id}`}
                                    />
                                    <span>{relation.status?.toLowerCase() === "y" ? "Active" : "Deactivated"}</span>
                                  </label>
                                </div>
                              </td>
                              <td className="text-center">
                                <button
                                  className="btn btn-sm btn-outline-primary"
                                  onClick={() => handleEdit(relation)}
                                  disabled={relation.status?.toLowerCase() !== "y"}
                                >
                                  <i className="fa fa-pencil"></i>
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="4" className="text-center">No relation data found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  {/* PAGINATION USING REUSABLE COMPONENT */}
                  {filteredRelationData.length > 0 && (
                    <Pagination
                      totalItems={filteredRelationData.length}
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
                      <label className="form-label"> Relation Code <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        className="form-control"
                        id="code"
                        name="code"
                        placeholder=" Relation code"
                        value={formData.code}
                        onChange={handleInputChange}
                        maxLength={RELATION_CODE_MAX_LENGTH}
                        required
                        disabled={editingRelation ? true : false}
                      />
                    </div>
                    <div className=" col-md-3">
                      <label className="form-label">Relation Name <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        className="form-control"
                        id="relationName"
                        name="relationName"
                        placeholder="Relation Name"
                        value={formData.relationName}
                        onChange={handleInputChange}
                        maxLength={RELATION_NAME_MAX_LENGTH}
                        required
                      />
                    </div>

                    <div className=" col-md-3">
                      <button type="submit" className={`btn me-2 ${editingRelation ? "btn-success" : "btn-primary"}`} disabled={!isFormValid}>
                        {editingRelation ? "Update" : "Save"}
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              )}
              {showModal && (
                <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
                  <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title" id="staticBackdropLabel">Relation Reports</h5>
                        <button type="button" className="btn-close" onClick={() => setShowModal(false)} aria-label="Close"></button>
                      </div>
                      <div className="modal-body">
                        <p className="fw-semibold" style={{ fontSize: "14px" }}>Generate reports for relation data:</p>
                        <div className="list-group">
                          <button type="button" className="list-group-item list-group-item-action">Relation Distribution Report</button>
                          <button type="button" className="list-group-item list-group-item-action">Active/Inactive Relation Status Report</button>
                        </div>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                        <button type="button" className="btn btn-primary">Generate Report</button>
                      </div>
                    </div>
                  </div>
                </div>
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
                        <p className="mt-2" style={{fontSize:"14px"}}>
                          Are you sure you want to {confirmDialog.newStatus?.toLowerCase() === "y" ? "activate" : "deactivate"}{" "}
                          <strong>{relationData.find((relation) => relation.id === confirmDialog.relationId)?.relationName}</strong>?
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

export default Relationmaster;