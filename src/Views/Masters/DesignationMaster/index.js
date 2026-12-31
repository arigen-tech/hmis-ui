import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import LoadingScreen from "../../../Components/Loading";
import { MAS_DESIGNATION, MAS_USER_TYPE } from "../../../config/apiConfig";
import { getRequest, postRequest, putRequest } from "../../../service/apiService";
import {
    FETCH_DESIGNATION,
    ADD_DESIGNATION,
    UPDATE_DESIGNATION,
    STATUS_UPDATE_DESIGNATION,
    FAIL_TO_SAVE_CHANGES,
} from "../../../config/constants";

const DesignationMaster = () => {
    const [data, setData] = useState([]);
    const [userTypes, setUserTypes] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [popupMessage, setPopupMessage] = useState(null);
    const [isFormValid, setIsFormValid] = useState(false);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [formData, setFormData] = useState({
        designation_name: "",
        userTypeId: "",
    });
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        id: null,
        newStatus: "",
        name: "",
    });

    const formatDate = (dateString) => {
        if (!dateString?.trim()) return "N/A";
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "N/A";
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const fetchData = async (flag = 0) => {
        setLoading(true);
        try {
            const { response } = await getRequest(`${MAS_DESIGNATION}/getAll/${flag}`);
            console.log("Designations raw:", response);
            const list = Array.isArray(response) ? response : [];
            const normalized = list.map(item => ({
                ...item,
                id: item.designationId,
                designation_name: item.designationName, // use camelCase from API
                userTypeName: item.userTypeName,
                status: item.status,
                lastUpdatedDate: item.lastUpdatedDate,
            }));
            console.log("Normalized:", normalized);
            setData(normalized);
        } catch (error) {
            console.error("Fetch designations error:", error);
            showPopup(FETCH_DESIGNATION, "error");
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserTypes = async (flag = 1) => {
        try {
            const { response } = await getRequest(`${MAS_USER_TYPE}/getAll/${flag}`);
            console.log("User types raw:", response);
            const list = Array.isArray(response) ? response : [];
            setUserTypes(list);
        } catch (error) {
            console.error("Fetch user types error:", error);
            showPopup(FETCH_DESIGNATION, "error");
            setUserTypes([]);
        }
    };

    useEffect(() => {
        fetchData();
        fetchUserTypes();
    }, []);

    const showPopup = (msg, type, onCloseCallback = null) => {
        setPopupMessage({
            message: msg, type, onClose: () => {
                setPopupMessage(null);
                if (onCloseCallback) onCloseCallback();
            }
        });
    };

    const filteredData = data.filter(rec =>
        rec.designation_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
    const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
    const currentItems = filteredData.slice(indexOfFirst, indexOfLast);

    const resetForm = () => {
        setFormData({ designation_name: "", userTypeId: "" });
        setIsFormValid(false);
        setEditingRecord(null);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);

        if (!isFormValid) {
            setSaving(false);
            return;
        }

        try {
            const payload = {
                designationName: formData.designation_name.trim(),
                userTypeId: parseInt(formData.userTypeId, 10),
            };

            // For new record only
            if (!editingRecord) {
                payload.status = "n";
            }

            let response;

            if (editingRecord) {
                response = await putRequest(
                    `${MAS_DESIGNATION}/update/${editingRecord.id}`,
                    payload
                );

                if (response.status === 200) {
                    setPopupMessage({
                        message: "Designation updated successfully!",
                        type: "success",
                        onClose: () => {
                            setPopupMessage(null);
                            resetForm();
                            setShowForm(false);
                        }
                    });
                } else {
                    throw new Error(response.message || "Update failed");
                }

            } else {
                response = await postRequest(
                    `${MAS_DESIGNATION}/create`,
                    payload
                );

                if (response.status === 201 || response.status === 200) {
                    setPopupMessage({
                        message: "Designation added successfully!",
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
            console.error("Save error:", error);

            showPopup(
                error.response?.data?.message || FAIL_TO_SAVE_CHANGES,
                "error"
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (rec) => {
        setEditingRecord(rec);
        setFormData({
            designation_name: rec.designation_name || "",
            userTypeId: rec.userTypeId || "",
        });
        setIsFormValid(!!rec.designation_name && !!rec.userTypeId);
        setShowForm(true);
    };

    const handleSwitchChange = (id, currentStatus, name) => {
        const newStatus = currentStatus?.toLowerCase() === "y" ? "n" : "y";
        setConfirmDialog({ isOpen: true, id, newStatus, name });
    };

    const handleConfirm = async (confirmed) => {
        if (confirmed && confirmDialog.id !== null) {
            setSaving(true);

            try {
                const response = await putRequest(
                    `${MAS_DESIGNATION}/status/${confirmDialog.id}?status=${confirmDialog.newStatus}`
                );

                if (response && response.status === 200) {
                    setPopupMessage({
                        message: `Designation "${confirmDialog.name
                            }" ${confirmDialog.newStatus?.toLowerCase() === "y"
                                ? "activated"
                                : "deactivated"
                            } successfully!`,
                        type: "success",
                        onClose: () => {
                            setPopupMessage(null);
                            resetForm();
                            fetchData();
                            setCurrentPage(1);
                        },
                    });
                } else {
                    throw new Error(
                        response.message || "Failed to update status"
                    );
                }
            } catch (error) {
                console.error("Error updating status:", error);
                showPopup(STATUS_UPDATE_DESIGNATION, "error");
            } finally {
                setSaving(false);
            }
        }

        setConfirmDialog({
            isOpen: false,
            id: null,
            newStatus: "",
            name: "",
        });
    };

    const handleRefresh = () => {
        setSearchQuery("");
        setCurrentPage(1);
        fetchData();
    };

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        const updated = { ...formData, [id]: value };
        setFormData(updated);
        setIsFormValid(updated.designation_name.trim() !== "" && updated.userTypeId !== "");
    };

    return (
        <div className="content-wrapper">
            <div className="card form-card">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                        {showForm && <button className="btn-back" title="Back" onClick={() => {
                            resetForm();
                            setShowForm(false);
                        }}><i className="icofont-arrow-left"></i></button>}
                        <h4 className="card-title p-1 mb-0 ps-0">Designation Master</h4>
                    </div>
                    <div className="d-flex justify-content-end align-items-center">
                        {!showForm && (
                            <input
                                className="form-control form-control-sm w-50 me-2"
                                placeholder="Search by Name"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setCurrentPage(1);
                                }}
                                style={{ height: "31px" }}
                            />
                        )}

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
                    {loading && !showForm && <LoadingScreen />}

                    {!showForm && !loading && (
                        <>
                            <table className="table table-bordered table-hover">
                                <thead className="table-light">
                                    <tr>
                                        <th>Designation Name</th>
                                        <th>User Type</th>
                                        <th>Last Updated Date</th>
                                        <th>Status</th>
                                        <th className="text-center">Edit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentItems.length > 0 ? (
                                        currentItems.map((rec) => (
                                            <tr key={rec.id}>
                                                <td>{rec.designation_name}</td>
                                                <td>{rec.userTypeName}</td>
                                                <td>{formatDate(rec.lastUpdateDate)}</td>
                                                <td>
                                                    <div className="form-check form-switch">
                                                        <label className="form-check-label ms-1">
                                                            <input
                                                                type="checkbox"
                                                                className="form-check-input me-0"
                                                                checked={rec.status?.toLowerCase() === "y"}
                                                                onChange={() =>
                                                                    handleSwitchChange(rec.id, rec.status, rec.designation_name)
                                                                }
                                                            />
                                                            <span>{rec.status?.toLowerCase() === "y" ? "Active" : "Inactive"}</span>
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
                                            <td colSpan="5" className="text-center">
                                                No Records Found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            <Pagination
                                totalItems={filteredData.length}
                                itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                                currentPage={currentPage}
                                onPageChange={setCurrentPage}
                            />
                        </>
                    )}

                    {showForm && (
                        <form className="row align-items-end mb-3" onSubmit={handleSave}>
                            <div className="form-group col-md-3">
                                <label className="form-label">Designation Name <span className="text-danger">*</span></label>
                                <input
                                    type="text"
                                    id="designation_name"
                                    className="form-control"
                                    value={formData.designation_name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group col-md-3">
                                <label className="form-label">User Type <span className="text-danger">*</span></label>
                                <select
                                    id="userTypeId"
                                    className="form-control"
                                    value={formData.userTypeId}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="">Select User Type</option>
                                    {userTypes.map((item) => (
                                        <option key={item.userTypeId} value={item.userTypeId}>
                                            {item.userTypeName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-3">
                                <button
                                    type="submit"
                                    className={`btn me-2 ${editingRecord ? "btn-success" : "btn-primary"}`}
                                    disabled={!isFormValid || saving}
                                >
                                    {saving ? "Saving..." : editingRecord ? "Update" : "Save"}
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        resetForm();
                                        setShowForm(false);
                                    }}
                                >
                                    Cancel
                                </button>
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
                            <div className="modal-dialog modal-dialog-centered">
                                <div className="modal-content">
                                    <div className="modal-header">
                                        <h4 className="modal-title">Confirm Status Change</h4>
                                        <button type="button" className="btn-close" onClick={() => handleConfirm(false)}></button>
                                    </div>
                                    <div className="modal-body">
                                        <p className="mt-2" style={{ fontSize: "14px" }}>
                                            Are you sure you want to{" "}
                                            {confirmDialog.newStatus?.toLowerCase() === "y" ? "activate" : "deactivate"}{" "}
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
    );
};

export default DesignationMaster;