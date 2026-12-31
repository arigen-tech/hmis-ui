import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import { API_HOST, MAS_RELIGION } from "../../../config/apiConfig";
import LoadingScreen from "../../../Components/Loading"
import { postRequest, putRequest, getRequest } from "../../../service/apiService"
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination"
import {
    FETCH_RELIGION_ERR_MSG,
    UPDATE_RELIGION_SUCC_MSG,
    ADD_RELIGION_SUCC_MSG,
    DUPLICATE_RELIGION,
    FAIL_TO_SAVE_CHANGES,
    FAIL_TO_UPDATE_STS
} from "../../../config/constants";



const Religionmaster = () => {
    const [religionData, setReligionData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    // FIXED: Removed unused pageInput state (handled by Pagination component)
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, religionId: null, newStatus: false });
    const [popupMessage, setPopupMessage] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingReligion, setEditingReligion] = useState(null);
    const [isFormValid, setIsFormValid] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        religionName: "",
    });
    const [loading, setLoading] = useState(true);

    const RELIGION_NAME_MAX_LENGTH = 30;


    useEffect(() => {
        fetchReligionData(0);
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const fetchReligionData = async (flag = 0) => {
        try {
            setLoading(true);
            const response = await getRequest(`${MAS_RELIGION}/getAll/${flag}`);
            if (response && response.response) {

                const mappedData = response.response.map(item => ({
                    id: item.id,
                    religionName: item.name,
                    status: item.status,
                    lastChgBy: item.lastChgBy,
                    lastChgDate: item.lastChgDate
                }));
                setReligionData(mappedData);
            }
        } catch (err) {
            console.error("Error fetching religion data:", err);
            showPopup(FETCH_RELIGION_ERR_MSG, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        // FIXED: Page reset is now handled by useEffect
    };

    const filteredReligions = (religionData || []).filter(
        (religion) =>
            religion?.religionName?.toLowerCase().includes(searchQuery?.toLowerCase() || "")
    );


    // FIXED: Added check for empty filteredReligions
    const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
    const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
    const currentItems = filteredReligions.length > 0 ?
        filteredReligions.slice(indexOfFirst, indexOfLast) : [];


    const handleEdit = (religion) => {
        setEditingReligion(religion);
        setFormData({
            religionName: religion.religionName,
        });
        setIsFormValid(true);
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({
            religionName: "",
        });

        setEditingReligion(null);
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
                name: formData.religionName.trim(),
            };

            // Duplicate check
            const isDuplicate = religionData.some(
                (religion) =>
                    religion.id !== (editingReligion?.id || null) &&
                    religion.religionName.trim().toLowerCase() ===
                    formData.religionName.trim().toLowerCase()
            );

            if (isDuplicate) {
                showPopup(DUPLICATE_RELIGION, "error");
                setLoading(false);
                return;
            }

            let response;

            if (editingReligion) {

                payload.status = editingReligion.status;

                response = await putRequest(
                    `${MAS_RELIGION}/updateById/${editingReligion.id}`,
                    payload
                );

                if (response.status === 200) {
                    setPopupMessage({
                        message: UPDATE_RELIGION_SUCC_MSG,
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
                    `${MAS_RELIGION}/create`,
                    payload
                );

                if (response.status === 201 || response.status === 200) {
                    setPopupMessage({
                        message: ADD_RELIGION_SUCC_MSG,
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
            console.error("Error saving religion:", error);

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
        setConfirmDialog({ isOpen: true, religionId: id, newStatus });
    };

    const [saving, setSaving] = useState(false);

    const handleConfirm = async (confirmed) => {
        if (confirmed && confirmDialog.religionId !== null) {
            setSaving(true);

            try {
                const response = await putRequest(
                    `${MAS_RELIGION}/status/${confirmDialog.religionId}?status=${confirmDialog.newStatus}`
                );

                if (response && response.status === 200) {
                    setPopupMessage({
                        message: `Religion "${confirmDialog.name
                            }" ${confirmDialog.newStatus?.toLowerCase() === "y"
                                ? "activated"
                                : "deactivated"
                            } successfully!`,
                        type: "success",
                        onClose: () => {
                            setPopupMessage(null);
                            resetForm();
                            fetchReligionData();
                            setCurrentPage(1);
                        },
                    });
                } else {
                    throw new Error(
                        response.message || "Failed to update religion status"
                    );
                }
            } catch (err) {
                console.error("Error updating religion status:", err);
                showPopup(FAIL_TO_UPDATE_STS, "error");
            } finally {
                setSaving(false);
            }
        }

        setConfirmDialog({
            isOpen: false,
            religionId: null,
            newStatus: "",
            name: "",
        });
    };
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        const updatedFormData = { ...formData, [id]: value };
        setFormData(updatedFormData);
        // FIXED: Use updatedFormData for validation
        setIsFormValid(updatedFormData.religionName.trim() !== "");
    };

    const handleRefresh = () => {
        setSearchQuery("");
        // FIXED: Page reset is now handled by useEffect
        fetchReligionData();
    };

    return (
        <div className="content-wrapper">
            <div className="row">
                <div className="col-12 grid-margin stretch-card">
                    <div className="card form-card">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center gap-2">
                                {showForm && <button className="btn-back" title="Back" onClick={() => setShowForm(false)}><i className="icofont-arrow-left"></i></button>}
                                <h4 className="card-title p-1 mb-0 ps-0">Religion Master</h4>
                            </div>

                            <div className="d-flex justify-content-between align-items-center">
                                {!showForm ? (
                                    <form className="d-inline-block searchform me-2" role="search">
                                        <div className="input-group searchinput">
                                            <input
                                                type="search"
                                                className="form-control"
                                                placeholder="Search Religions"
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
                                                    setShowForm(true);
                                                    setEditingReligion(null);
                                                    setFormData({ religionName: "" });
                                                    setIsFormValid(false);
                                                }}
                                            >
                                                <i className="mdi mdi-plus"></i> Add
                                            </button>
                                            <button type="button" className="btn btn-success btn-sm" onClick={handleRefresh}>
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
                                                    <th>Religion Name</th>
                                                    <th>Status</th>
                                                    <th className="text-center">Edit</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentItems.length > 0 ? (
                                                    currentItems.map((religion) => (
                                                        <tr key={religion.id}>
                                                            <td>{religion.religionName}</td>
                                                            <td>
                                                                <div className="form-check form-switch">
                                                                    <label
                                                                        className="form-check-label px-0 ps-1"
                                                                        htmlFor={`switch-${religion.id}`}
                                                                    >
                                                                        <input
                                                                            className="form-check-input me-0"
                                                                            type="checkbox"
                                                                            checked={religion.status?.toLowerCase() === "y"}
                                                                            onChange={() => handleSwitchChange(religion.id, religion.status?.toLowerCase() === "y" ? "n" : "y")}
                                                                            id={`switch-${religion.id}`}
                                                                        />
                                                                        <span>{religion.status?.toLowerCase() === "y" ? "Active" : "Deactivated"}</span>
                                                                    </label>
                                                                </div>
                                                            </td>
                                                            <td className="text-center">
                                                                <button
                                                                    className="btn btn-sm btn-outline-primary"
                                                                    onClick={() => handleEdit(religion)}
                                                                    disabled={religion.status?.toLowerCase() !== "y"}
                                                                >
                                                                    <i className="fa fa-pencil"></i>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={3} className="text-center">
                                                            No religions found
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                    {/* FIXED: Only show pagination when there are multiple pages */}
                                    {filteredReligions.length > DEFAULT_ITEMS_PER_PAGE && (
                                        <Pagination
                                            totalItems={filteredReligions.length}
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
                                            <label className="form-label">Religion Name <span className="text-danger">*</span></label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="religionName"
                                                placeholder="Religion Name"
                                                value={formData.religionName}
                                                onChange={handleInputChange}
                                                maxLength={RELIGION_NAME_MAX_LENGTH}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <button type="submit" className={`btn me-2 ${editingReligion ? "btn-success" : "btn-primary"}`} disabled={!isFormValid}>
                                                {editingReligion ? "Update" : "Save"}

                                            </button>
                                            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}
                            {showModal && (
                                <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1" aria-labelledby="staticBackdropLabel" aria-hidden="true">
                                    <div className="modal-dialog">
                                        <div className="modal-content">
                                            <div className="modal-header">
                                                <h1 className="modal-title fs-5" id="staticBackdropLabel">Modal title</h1>
                                                <button type="button" className="btn-close" onClick={() => setShowModal(false)} aria-label="Close"></button>
                                            </div>
                                            <div className="modal-body">
                                                {/* Your modal content goes here */}
                                                ...
                                            </div>
                                            <div className="modal-footer">
                                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
                                                <button type="button" className="btn btn-primary">Understood</button>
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
                                                <p className="mt-2" style={{ fontSize: "14px" }}>
                                                    Are you sure you want to {confirmDialog.newStatus?.toLowerCase() === "y" ? "activate" : "deactivate"}{" "}
                                                    <strong>{religionData.find((religion) => religion.id === confirmDialog.religionId)?.religionName}</strong>?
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

export default Religionmaster;