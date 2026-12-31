import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import axios from "axios";
import { API_HOST, MAS_DEPARTMENT_TYPE } from "../../../config/apiConfig";
import LoadingScreen from "../../../Components/Loading";
import { postRequest, putRequest, getRequest } from "../../../service/apiService"
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import {
    FETCH_DEPARTMENT_TYPE_ERR_MSG, UPDATE_DEPARTMENT_TYPE_SUCC_MSG, DUPLICATE_DEPARTMENT_TYPE, ADD_DEPARTMENT_TYPE_SUCC_MSG,
    FAIL_TO_SAVE_CHANGES, FAIL_TO_UPDATE_STS
} from "../../../config/constants";

const Departmenttype = () => {
    const [departmentTypes, setDepartmentTypes] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, categoryId: null, newStatus: false });
    const [popupMessage, setPopupMessage] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingType, setEditingType] = useState(null);
    const [isFormValid, setIsFormValid] = useState(false);
    const [formData, setFormData] = useState({
        departmentTypeCode: "",
        departmentTypeName: "",
    });
    const [loading, setLoading] = useState(true);

    const DepartmentType__NAME_MAX_LENGTH = 30;
    const DepartmentType_CODE_MAX_LENGTH = 8;

    useEffect(() => {
        fetchDepartmentTypes(0);
    }, []);

    const [saving, setSaving] = useState(false);

    const resetForm = () => {
        setFormData({
            departmentTypeCode: "",
            departmentTypeName: "",
        });

        setEditingType(null);
    };

    const fetchDepartmentTypes = async (flag = 0) => {
        try {
            setLoading(true);
            const response = await getRequest(`${MAS_DEPARTMENT_TYPE}/getAll/${flag}`);
            if (response && response.response) {
                setDepartmentTypes(response.response);
            }
        } catch (err) {
            console.error("Error fetching department types:", err);
            showPopup(FETCH_DEPARTMENT_TYPE_ERR_MSG, "error");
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

    const filteredDepartmentTypes = departmentTypes.filter((type) => {
        const query = searchQuery.toLowerCase();
        return (
            type.departmentTypeCode?.toLowerCase().includes(query) ||
            type.departmentTypeName?.toLowerCase().includes(query)
        );
    });

    const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
    const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
    const currentItems = filteredDepartmentTypes.slice(indexOfFirst, indexOfLast);

    const handleEdit = (type) => {
        setEditingType(type);
        setFormData({
            departmentTypeCode: type.departmentTypeCode,
            departmentTypeName: type.departmentTypeName,
        });
        setIsFormValid(true);
        setShowForm(true);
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
                departmentTypeCode: formData.departmentTypeCode.trim(),
                departmentTypeName: formData.departmentTypeName.trim(),
            };

            // For new record only
            if (!editingType) {
                payload.status = "y";
            }

            let response;

            if (editingType) {
                response = await putRequest(
                    `${MAS_DEPARTMENT_TYPE}/updateById/${editingType.id}`,
                    {
                        ...payload,
                        status: editingType.status,
                    }
                );

                if (response.status === 200) {
                    setPopupMessage({
                        message: "Department type updated successfully!",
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

                // Duplicate check
                const isDuplicate = departmentTypes.some(
                    (type) =>
                        type.departmentTypeCode === payload.departmentTypeCode ||
                        type.departmentTypeName === payload.departmentTypeName
                );

                if (isDuplicate) {
                    showPopup(DUPLICATE_DEPARTMENT_TYPE, "error");
                    setSaving(false);
                    return;
                }

                response = await postRequest(
                    `${MAS_DEPARTMENT_TYPE}/create`,
                    payload
                );

                if (response.status === 201 || response.status === 200) {
                    setPopupMessage({
                        message: "Department type added successfully!",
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
        setConfirmDialog({ isOpen: true, categoryId: id, newStatus });
    };

    const handleConfirm = async (confirmed) => {
        if (confirmed && confirmDialog.categoryId !== null) {
            setLoading(true);

            try {
                const response = await putRequest(
                    `${MAS_DEPARTMENT_TYPE}/status/${confirmDialog.categoryId}?status=${confirmDialog.newStatus}`
                );

                if (response && response.status === 200) {
                    setPopupMessage({
                        message: `Department type ${confirmDialog.newStatus?.toLowerCase() === "y"
                            ? "activated"
                            : "deactivated"
                            } successfully!`,
                        type: "success",
                        onClose: () => {
                            setPopupMessage(null);
                            fetchDepartmentTypes();
                        }
                    });
                } else {
                    throw new Error(response.message || "Status update failed");
                }

            } catch (err) {
                console.error("Error updating department type status:", err);

                showPopup(
                    err.response?.data?.message || FAIL_TO_UPDATE_STS,
                    "error"
                );
            } finally {
                setLoading(false);

                setConfirmDialog({
                    isOpen: false,
                    categoryId: null,
                    newStatus: null
                });
            }
        } else {
            setConfirmDialog({
                isOpen: false,
                categoryId: null,
                newStatus: null
            });
        }
    };

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData((prevData) => {
            const newData = { ...prevData, [id]: value };
            setIsFormValid(newData.departmentTypeCode.trim() !== "" && newData.departmentTypeName.trim() !== "");
            return newData;
        });
    };

    const handleRefresh = () => {
        setSearchQuery("");
        setCurrentPage(1);
        fetchDepartmentTypes();
    };

    return (
        <div className="content-wrapper">
            <div className="row">
                <div className="col-12 grid-margin stretch-card">
                    <div className="card form-card">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center gap-2">
                                {showForm && <button className="btn-back" title="Back" onClick={() => setShowForm(false)}><i className="icofont-arrow-left"></i></button>}
                                <h4 className="card-title p-1 mb-0 ps-0">Department Type Master</h4>
                            </div>
                            <h4 className="card-title p-1 mb-0 ps-0"></h4>
                            <div className="d-flex justify-content-between align-items-center">
                                {!showForm ? (
                                    <form className="d-inline-block searchform me-2" role="search">
                                        <div className="input-group searchinput">
                                            <input
                                                type="search"
                                                className="form-control"
                                                placeholder="Search Department Type"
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
                                                onClick={() => setShowForm(true)}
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
                                                    <th>Department Type Code</th>
                                                    <th>Department Type Name</th>
                                                    <th>Status</th>
                                                    <th className="text-center">Edit</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentItems.map((type) => (
                                                    <tr key={type.id}>
                                                        <td>{type.departmentTypeCode}</td>
                                                        <td>{type.departmentTypeName}</td>
                                                        <td>
                                                            <div className="form-check form-switch">
                                                                <label
                                                                    className="form-check-label ms-1"
                                                                    htmlFor={`switch-${type.id}`}
                                                                >
                                                                    <input
                                                                        className="form-check-input me-0"
                                                                        type="checkbox"
                                                                        checked={type.status?.toLowerCase() === "y"}
                                                                        onChange={() => handleSwitchChange(type.id, type.status?.toLowerCase() === "y" ? "n" : "y")}
                                                                        id={`switch-${type.id}`}
                                                                    />
                                                                    <span>{type.status?.toLowerCase() === "y" ? "Active" : "Deactivated"}</span>
                                                                </label>
                                                            </div>
                                                        </td>
                                                        <td className="text-center">
                                                            <button
                                                                className="btn btn-sm btn-outline-primary"
                                                                onClick={() => handleEdit(type)}
                                                                disabled={type.status?.toLowerCase() !== "y"}
                                                            >
                                                                <i className="fa fa-pencil"></i>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    {/* PAGINATION USING REUSABLE COMPONENT */}
                                    {filteredDepartmentTypes.length > 0 && (
                                        <Pagination
                                            totalItems={filteredDepartmentTypes.length}
                                            itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                                            currentPage={currentPage}
                                            onPageChange={setCurrentPage}
                                        />
                                    )}
                                </>
                            ) : (
                                <form onSubmit={handleSave}>
                                    <div className="row align-items-end mb-2">
                                        <div className="form-group col-md-3">
                                            <label className="form-label">Department Type Code <span className="text-danger">*</span></label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="departmentTypeCode"
                                                name="departmentTypeCode"
                                                placeholder="Code"
                                                value={formData.departmentTypeCode}
                                                maxLength={DepartmentType_CODE_MAX_LENGTH}
                                                onChange={handleInputChange}
                                                required
                                                disabled={editingType ? true : false}
                                            />
                                        </div>
                                        <div className="form-group col-md-3">
                                            <label className="form-label">Department Type Name <span className="text-danger">*</span></label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="departmentTypeName"
                                                name="departmentTypeName"
                                                placeholder="Name"
                                                value={formData.departmentTypeName}
                                                onChange={handleInputChange}
                                                maxLength={DepartmentType__NAME_MAX_LENGTH}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <button type="submit" className={`btn me-2 ${editingType ? "btn-success" : "btn-primary"}`} disabled={!isFormValid}>
                                                {editingType ? "Update" : "Save"}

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
                                                    <strong>{departmentTypes.find((type) => type.id === confirmDialog.categoryId)?.departmentTypeName}</strong>?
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

export default Departmenttype;