import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import { API_HOST, MAS_DEPARTMENT, MAS_DEPARTMENT_TYPE, MAS_WARD_CATEGORY, WARD_ID } from "../../../config/apiConfig";
import LoadingScreen from "../../../Components/Loading";
import { postRequest, putRequest, getRequest } from "../../../service/apiService"
import { ADD_DEPARTMENT_SUCC_MSG, DUPLICATE_DEPARTMENT, FAIL_TO_SAVE_CHANGES, FAIL_TO_UPDATE_STS, FETCH_DEPARTMENT_ERR_MSG, FETCH_DEPARTMENT_TYPE_ERR_MSG, FETCH_WARD_CATEGORY_ERR_MSG, UPDATE_DEPARTMENT_SUCC_MSG } from "../../../config/constants";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";

const DepartmentMaster = () => {
    const [departments, setDepartments] = useState([]);
    const [departmentTypes, setDepartmentTypes] = useState([]);
    const [wardCategories, setWardCategories] = useState([]);
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, categoryId: null, newStatus: false });
    const [formData, setFormData] = useState({
        departmentCode: "",
        departmentName: "",
        departmentType: "",
        departmentTypeId: "",
        departmentNo: "",
        wardCategoryId: "",
        indentApplicable: "n"
    });
    const [searchQuery, setSearchQuery] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [isFormValid, setIsFormValid] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState(null);
    const [popupMessage, setPopupMessage] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);

    const DEPARTMENT_CODE_MAX_LENGTH = 8;
    const DEPARTMENT_NAME_MAX_LENGTH = 30;
    const DEPARTMENT_NUMBER_MAX_LENGTH = 8;

    useEffect(() => {
        fetchDepartments(0);
        fetchDepartmentTypes(1);
        fetchWardCategories(1);
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const fetchDepartments = async (flag = 0) => {
        try {
            setLoading(true);
            const response = await getRequest(`${MAS_DEPARTMENT}/getAll/${flag}`);
            if (response && response.response) {
                setDepartments(response.response);
            }
        } catch (err) {
            console.error("Error fetching departments:", err);
            showPopup(FETCH_DEPARTMENT_ERR_MSG, "error");
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartmentTypes = async (flag = 1) => {
        try {
            const response = await getRequest(`${MAS_DEPARTMENT_TYPE}/getAll/${flag}`);
            if (response && response.response) {
                setDepartmentTypes(response.response);
            }
        } catch (err) {
            console.error("Error fetching department types:", err);
            showPopup(FETCH_DEPARTMENT_TYPE_ERR_MSG, "error");
        }
    };

    const fetchWardCategories = async (flag = 1) => {
        try {
            const response = await getRequest(`${MAS_WARD_CATEGORY}/getAll/${flag}`);
            if (response && response.response) {
                setWardCategories(response.response);
            }
        } catch (err) {
            console.error("Error fetching ward categories:", err);
            showPopup(FETCH_WARD_CATEGORY_ERR_MSG, "error");
        }
    };

    const getFilteredDepartments = () => {
        if (!searchQuery.trim()) return departments;

        const query = searchQuery.toLowerCase().trim();
        return departments.filter((dept) => {
            return (
                dept.departmentCode?.toLowerCase().includes(query) ||
                dept.departmentName?.toLowerCase().includes(query) ||
                dept.departmentTypeName?.toLowerCase().includes(query)
            );
        });
    };

    const filteredDepartments = getFilteredDepartments();

    const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
    const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
    const currentItems = filteredDepartments.length > 0 ?
        filteredDepartments.slice(indexOfFirst, indexOfLast) : [];

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData((prevData) => ({ ...prevData, [id]: value }));

        const updatedFormData = {
            ...formData,
            [id]: value,
        };

        const isValid =
            (updatedFormData.departmentCode || "").trim() !== "" &&
            (updatedFormData.departmentName || "").trim() !== "" &&
            (updatedFormData.departmentType || "").trim() !== "";

        setIsFormValid(isValid);
    };

    const handleCheckboxChange = (e) => {
        const { id, checked } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [id]: checked ? "y" : "n"
        }));
    };

    const handleEdit = (dept) => {
        setEditingDepartment(dept);
        setFormData({
            departmentCode: dept.departmentCode,
            departmentName: dept.departmentName,
            departmentType: dept.departmentTypeName,
            departmentTypeId: dept.departmentTypeId,
            departmentNo: dept.departmentNo || "",
            wardCategoryId: dept.wardCategoryId || "",
            indentApplicable: dept.indentApplicable || "n"
        });
        setIsFormValid(true);
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({
            departmentCode: "",
            departmentName: "",
            departmentType: "",
            departmentTypeId: "",
            departmentNo: "",
            wardCategoryId: "",
            indentApplicable: "n",
        });

        setEditingDepartment(null);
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
            const isDuplicate = departments.some(
                (dept) =>
                    dept.id !== (editingDepartment ? editingDepartment.id : null) &&
                    (
                        dept.departmentCode?.trim().toLowerCase() ===
                        formData.departmentCode.trim().toLowerCase() ||
                        (
                            formData.departmentNo &&
                            dept.departmentNo === formData.departmentNo
                        )
                    )
            );

            if (isDuplicate) {
                showPopup(DUPLICATE_DEPARTMENT, "error");
                setLoading(false);
                return;
            }

            // Payload
            const payload = {
                departmentCode: formData.departmentCode.trim(),
                departmentName: formData.departmentName.trim(),
                departmentTypeId: formData.departmentTypeId,
                departmentNo: formData.departmentNo || null,
                indentApplicable: formData.indentApplicable,
            };

            // Add wardCategoryId only for ward department type
            if (
                parseInt(formData.departmentTypeId) === WARD_ID &&
                formData.wardCategoryId
            ) {
                payload.wardCategoryId = formData.wardCategoryId;
            } else {
                payload.wardCategoryId = null;
            }

            let response;

            if (editingDepartment) {

                payload.status = editingDepartment.status;

                response = await putRequest(
                    `${MAS_DEPARTMENT}/updateById/${editingDepartment.id}`,
                    payload
                );

                if (response.status === 200) {
                    setPopupMessage({
                        message: UPDATE_DEPARTMENT_SUCC_MSG,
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
                    `${MAS_DEPARTMENT}/create`,
                    payload
                );

                if (response.status === 201 || response.status === 200) {
                    setPopupMessage({
                        message: ADD_DEPARTMENT_SUCC_MSG,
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
            console.error("Error saving department:", error);

            showPopup(
                `${FAIL_TO_SAVE_CHANGES} ${error.response?.data?.message || error.message
                }`,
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
        setConfirmDialog({ isOpen: true, categoryId: id, newStatus });
    };
    const [saving, setSaving] = useState(false);

    const handleConfirm = async (confirmed) => {
        if (confirmed && confirmDialog.categoryId !== null) {
            setSaving(true);

            try {
                const response = await putRequest(
                    `${MAS_DEPARTMENT}/status/${confirmDialog.categoryId}?status=${confirmDialog.newStatus}`
                );

                if (response && response.status === 200) {
                    setPopupMessage({
                        message: `Department "${confirmDialog.name
                            }" ${confirmDialog.newStatus?.toLowerCase() === "y"
                                ? "activated"
                                : "deactivated"
                            } successfully!`,
                        type: "success",
                        onClose: () => {
                            setPopupMessage(null);
                            resetForm();
                            fetchDepartments();
                            setCurrentPage(1);
                        },
                    });
                } else {
                    throw new Error(
                        response.message || "Failed to update department status"
                    );
                }
            } catch (error) {
                console.error("Error updating department status:", error);
                showPopup(FAIL_TO_UPDATE_STS, "error");
            } finally {
                setSaving(false);
            }
        }

        setConfirmDialog({
            isOpen: false,
            categoryId: null,
            newStatus: "",
            name: "",
        });
    };

    const handleRefresh = () => {
        setSearchQuery("");
        setCurrentPage(1);
        fetchDepartments();
    };

    return (
        <div className="content-wrapper">
            <div className="row">
                <div className="col-12 grid-margin stretch-card">
                    <div className="card form-card">
                        <div className="card-header d-flex justify-content-between align-items-center">
                            <div className="d-flex align-items-center gap-2">
                                {showForm && <button className="btn-back" title="Back" onClick={() => setShowForm(false)}><i className="icofont-arrow-left"></i></button>}
                                <h4 className="card-title p-1 mb-0 ps-0">Department Master</h4>
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                {!showForm ? (
                                    <form className="d-inline-block searchform me-2" role="search">
                                        <div className="input-group searchinput">
                                            <input
                                                type="search"
                                                className="form-control"
                                                placeholder="Search..."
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
                                                    setShowForm(true);
                                                    setEditingDepartment(null);
                                                    setFormData({
                                                        departmentCode: "",
                                                        departmentName: "",
                                                        departmentType: "",
                                                        departmentTypeId: "",
                                                        departmentNo: "",
                                                        wardCategoryId: "",
                                                        indentApplicable: "n"
                                                    });
                                                    setIsFormValid(false);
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
                                                    <th>Department Code</th>
                                                    <th>Department</th>
                                                    <th>Department Type</th>
                                                    <th>Department Number</th>
                                                    <th>Indent Applicable</th>
                                                    <th>Status</th>
                                                    <th className="text-center">Edit</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {currentItems.length > 0 ? (
                                                    currentItems.map((dept) => (
                                                        <tr key={dept.id}>
                                                            <td>{dept.departmentCode}</td>
                                                            <td>{dept.departmentName}</td>
                                                            <td>{dept.departmentTypeName}</td>
                                                            <td>{dept.departmentNo || "-"}</td>
                                                            <td>
                                                                {dept.indentApplicable === "y" ? "Yes" : "No"}
                                                            </td>
                                                            <td>
                                                                <div className="form-check form-switch">
                                                                    <label className="form-check-label px-0 ps-1" htmlFor={`switch-${dept.id}`}>
                                                                        <input
                                                                            className="form-check-input me-0"
                                                                            type="checkbox"
                                                                            checked={dept.status?.toLowerCase() === "y"}
                                                                            onChange={() => handleSwitchChange(dept.id, dept.status?.toLowerCase() === "y" ? "n" : "y")}
                                                                            id={`switch-${dept.id}`}
                                                                        />
                                                                        <span>{dept.status?.toLowerCase() === "y" ? "Active" : "Deactivated"}</span>
                                                                    </label>
                                                                </div>
                                                            </td>
                                                            <td className="text-center">
                                                                <button
                                                                    className="btn btn-sm btn-outline-primary"
                                                                    onClick={() => handleEdit(dept)}
                                                                    disabled={dept.status?.toLowerCase() !== "y"}
                                                                >
                                                                    <i className="fa fa-pencil"></i>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={7} className="text-center">
                                                            No departments found
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {filteredDepartments.length > DEFAULT_ITEMS_PER_PAGE && (
                                        <Pagination
                                            totalItems={filteredDepartments.length}
                                            itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                                            currentPage={currentPage}
                                            onPageChange={setCurrentPage}
                                        />
                                    )}
                                </>
                            ) : (
                                <form onSubmit={handleSave}>
                                    <div className="row align-items-end">
                                        <div className="col-md-3">
                                            <label className="form-label">
                                                Department Code <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="departmentCode"
                                                name="departmentCode"
                                                placeholder="Department Code"
                                                value={formData.departmentCode}
                                                onChange={handleInputChange}
                                                maxLength={DEPARTMENT_CODE_MAX_LENGTH}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-3">
                                            <label className="form-label">
                                                Department Type <span className="text-danger">*</span>
                                            </label>
                                            <select
                                                className="form-control"
                                                id="departmentType"
                                                name="departmentType"
                                                value={formData.departmentType}
                                                onChange={(e) => {
                                                    const selectedIndex = e.target.selectedIndex;
                                                    const selectedOption = e.target.options[selectedIndex];
                                                    const typeId = parseInt(selectedOption.getAttribute('data-id'), 10);
                                                    const typeName = e.target.value;

                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        departmentType: typeName,
                                                        departmentTypeId: isNaN(typeId) ? null : typeId,
                                                        wardCategoryId: typeId === WARD_ID ? prev.wardCategoryId : ""
                                                    }));
                                                }}
                                                required
                                            >
                                                <option value="">Select Department Type</option>
                                                {departmentTypes.map((type) => (
                                                    <option key={type.id} value={type.departmentTypeName} data-id={type.id}>
                                                        {type.departmentTypeName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label">
                                                Department <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="departmentName"
                                                name="departmentName"
                                                placeholder="Department Name"
                                                value={formData.departmentName}
                                                onChange={handleInputChange}
                                                maxLength={DEPARTMENT_NAME_MAX_LENGTH}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label">
                                                Department Number
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                id="departmentNo"
                                                name="departmentNo"
                                                placeholder="Department Number"
                                                value={formData.departmentNo}
                                                onChange={handleInputChange}
                                                maxLength={DEPARTMENT_NUMBER_MAX_LENGTH}
                                            />
                                        </div>


                                        {/* Ward Category Field - Only shown when department type ID is WARD_ID (10) */}
                                        {parseInt(formData.departmentTypeId) === WARD_ID && (
                                            <div className="col-md-3 mt-3">
                                                <label className="form-label">
                                                    Ward Category <span className="text-danger">*</span>
                                                </label>
                                                <select
                                                    className="form-control"
                                                    id="wardCategoryId"
                                                    name="wardCategoryId"
                                                    value={formData.wardCategoryId}
                                                    onChange={handleInputChange}
                                                    required={parseInt(formData.departmentTypeId) === WARD_ID}
                                                >
                                                    <option value="">Select Ward Category</option>
                                                    {wardCategories.map((category) => (
                                                        <option key={category.categoryId} value={category.categoryId}>
                                                            {category.categoryName}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        <div className="col-md-3" style={{ height: "31px" }}>
                                            <div className="form-check" style={{ paddingLeft: "0" }}>
                                                <label
                                                    className="form-check-label d-flex align-items-center me-2"
                                                    htmlFor="indentApplicable"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        id="indentApplicable"
                                                        className="form-check-input m-0 me-2"
                                                        checked={formData.indentApplicable === "y"}
                                                        onChange={handleCheckboxChange}
                                                    />
                                                    <span>Is Indent Applicable</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className={parseInt(formData.departmentTypeId) === WARD_ID ? "col-md-6 mt-3" : "col-md-9 mt-3"}>
                                            <div className="d-flex justify-content-end">
                                                <button type="submit" className={`btn me-2 ${editingDepartment ? "btn-success" : "btn-primary"}`} disabled={!isFormValid}>
                                                    {editingDepartment ? "Update" : "Save"}
                                                </button>
                                                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            )}
                            {popupMessage && (
                                <Popup message={popupMessage.message} type={popupMessage.type} onClose={popupMessage.onClose} />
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
                                                    <strong>
                                                        {departments.find((dept) => dept.id === confirmDialog.categoryId)?.departmentName}
                                                    </strong>
                                                    ?
                                                </p>
                                            </div>
                                            <div className="modal-footer">
                                                <button type="button" className="btn btn-secondary" onClick={() => handleConfirm(false)}>
                                                    No
                                                </button>
                                                <button type="button" className="btn btn-primary" onClick={() => handleConfirm(true)}>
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

export default DepartmentMaster;