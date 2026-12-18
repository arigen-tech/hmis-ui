import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import { API_HOST, MAS_TEMPLATE } from "../../../config/apiConfig";
import LoadingScreen from "../../../Components/Loading";
import { postRequest, putRequest, getRequest } from "../../../service/apiService";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";

const Templatemaster = () => {
    const [templateData, setTemplateData] = useState([]);
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, applicationId: null, newStatus: false });
    const [formData, setFormData] = useState({ templateCode: "", templateName: "" });
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [isFormValid, setIsFormValid] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);
    const [popupMessage, setPopupMessage] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageInput, setPageInput] = useState("");
    const itemsPerPage = 5;

    const TEMPLATE_CODE_MAX_LENGTH = 48;
    const TEMPLATE_NAME_MAX_LENGTH = 120;


    const fetchTemplates = async (flag = 0) => {
        setLoading(true);
        setError(null);
        try {
            const response = await getRequest(`${MAS_TEMPLATE}/getAll/${flag}`);


            const templateList = response.response || [];
            const mappedTemplates = templateList.map(template => ({
                id: template.id,
                templateCode: template.templateCode || "No Code",
                templateName: template.templateName || "No Name",
                status: template.status || "n"
            }));

            setTemplateData(mappedTemplates);
        } catch (err) {
            console.error("Error fetching templates:", err);
            setError("Failed to fetch templates. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates(0);
    }, []);

    const showPopup = (message, type = 'info', onCloseCallback) => {
        setPopupMessage({
            message,
            type,
            onClose: () => {
                setPopupMessage(null);
                if (onCloseCallback) {
                    onCloseCallback();
                }
            }
        });
    };

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    const filteredTemplateData = templateData.filter(template =>
        template.templateCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.templateName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData(prevData => ({ ...prevData, [id]: value }));

        // Form validation
        setIsFormValid(
            formData.templateCode.trim() !== "" &&
            formData.templateName.trim() !== ""
        );
    };

    const handleTemplateEdit = (template) => {
        setEditingTemplate(template);
        setFormData({
            templateCode: template.templateCode,
            templateName: template.templateName
        });
        setShowForm(true);
        setIsFormValid(true);
    };

    const handleTemplateSave = async (e) => {
        e.preventDefault();
        if (!isFormValid) return;

        try {
            setLoading(true);


            const isDuplicate = templateData.some(
                (template) =>
                    template.templateCode === formData.templateCode ||
                    template.templateName === formData.templateName
            );

            if (isDuplicate) {
                showPopup("Template with the same code or name already exists!", "error");
                setLoading(false);
                return;
            }

            if (editingTemplate) {
                // Update existing template
                const response = await putRequest(`${MAS_TEMPLATE}/updateById/${editingTemplate.id}`, {
                    templateCode: formData.templateCode,
                    templateName: formData.templateName
                });

                console.log("Update Response:", response);

                if (response && response.response) {
                    const updatedTemplate = response.response;

                    // Update local state using the response from backend
                    setTemplateData(prevData =>
                        prevData.map(template =>
                            template.id === editingTemplate.id
                                ? {
                                    id: updatedTemplate.id || editingTemplate.id,
                                    templateCode: updatedTemplate.templateCode || formData.templateCode,
                                    templateName: updatedTemplate.templateName || formData.templateName,
                                    status: updatedTemplate.status || editingTemplate.status
                                }
                                : template
                        )
                    );

                    showPopup("Template updated successfully!", "success");
                } else {
                    throw new Error("Invalid response from server");
                }
            } else {
                // Create new template
                const response = await postRequest(`${MAS_TEMPLATE}/create`, {
                    templateCode: formData.templateCode,
                    templateName: formData.templateName,
                    status: "y"
                });

                console.log("Create Response:", response);

                if (response && response.response) {
                    const newTemplate = response.response;

                    // Add new entry to local state using the response from backend
                    setTemplateData(prevData => [
                        ...prevData,
                        {
                            id: newTemplate.id || Date.now(),
                            templateCode: newTemplate.templateCode || formData.templateCode,
                            templateName: newTemplate.templateName || formData.templateName,
                            status: "n"
                        }
                    ]);

                    showPopup("New template added successfully!", "success");
                } else {
                    throw new Error("Invalid response from server");
                }
            }

            // Reset form
            setFormData({ templateCode: "", templateName: "" });
            setShowForm(false);
            setEditingTemplate(null);
            setIsFormValid(false);
        } catch (err) {
            console.error("Error saving template:", err);
            showPopup(`Failed to save: ${err.response?.data?.message || err.message}`, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleSwitchChange = (id, currentStatus) => {
        setConfirmDialog({
            isOpen: true,
            applicationId: id,
            newStatus: currentStatus === "y" ? "n" : "y"
        });
    };

    const handleConfirm = async (confirmed) => {
        if (confirmed && confirmDialog.applicationId !== null) {
            try {
                setLoading(true);
                const response = await putRequest(
                    `${MAS_TEMPLATE}/status/${confirmDialog.applicationId}?status=${confirmDialog.newStatus}`
                );

                console.log("API Response:", response);

                if (response && (response.status === 200 || response.status === 201)) {
                    const updatedTemplate = response.data?.response || {};


                    showPopup(
                        `Template ${confirmDialog.newStatus === 'y' ? 'activated' : 'deactivated'} successfully!`,
                        "success",
                        () => {
                            setTemplateData(prevData =>
                                prevData.map(template =>
                                    template.id === confirmDialog.applicationId
                                        ? {
                                            ...template,
                                            status: updatedTemplate.status || confirmDialog.newStatus
                                        }
                                        : template
                                )
                            );
                        }
                    );
                } else {
                    throw new Error("Invalid response from server");
                }
            } catch (err) {
                console.error("Error updating status:", err);
                showPopup("Failed to change status", "error");
            } finally {
                setLoading(false);
                setConfirmDialog({ isOpen: false, applicationId: null, newStatus: null });
            }
        } else {
            setConfirmDialog({ isOpen: false, applicationId: null, newStatus: null });
        }
    };


    const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
    const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
    const currentItems = filteredTemplateData.slice(indexOfFirst, indexOfLast);

    return (
        <div className="content-wrapper">
            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">

                    <div class="d-flex align-items-center gap-2">
                        {showForm ? (<button class="btn-back" title="Back" onClick={() => {
                            setShowForm(false);
                            setEditingTemplate(null);
                        }}><i class="icofont-arrow-left"></i></button>) : ""}
                        <h4 class="card-title p-2 mb-0 ps-0">Template Master</h4>
                    </div>

                    <div className="d-flex justify-content-between align-items-center">
                        <form className="d-inline-block searchform" role="search">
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

                        <div className="d-flex align-items-center">
                            {!showForm ? (
                                <>
                                    <button
                                        type="button"
                                        className="btn btn-success btn-sm me-2 ms-2"
                                        onClick={() => {
                                            setShowForm(true);
                                            setFormData({ templateCode: "", templateName: "" });
                                            setEditingTemplate(null);
                                            setIsFormValid(false);
                                        }}
                                    >
                                        <i className="mdi mdi-plus"></i> Add
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-success btn-sm"
                                        onClick={fetchTemplates}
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
                        <div className="table-responsive packagelist">
                            {templateData.length === 0 ? (
                                <div className="alert alert-info text-center">
                                    No templates found.
                                </div>
                            ) : (
                                <table className="table table-bordered table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Template Code</th>
                                            <th>Template Name</th>
                                            <th>Status</th>
                                            <th className="text-center">Edit</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {currentItems.map((template) => (
                                            <tr key={template.id}>
                                                <td>{template.templateCode || "No Code"}</td>
                                                <td>{template.templateName || "No Name"}</td>
                                                <td>
                                                    <div className="form-check form-switch gap-0">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            checked={template.status === "y"}
                                                            onChange={() => handleSwitchChange(template.id, template.status)}
                                                            id={`switch-${template.id}`}
                                                        />
                                                        <label
                                                            className="form-check-label px-0"
                                                            htmlFor={`switch-${template.id}`}
                                                        >
                                                            {template.status === "y" ? 'Active' : 'Deactivated'}
                                                        </label>
                                                    </div>
                                                </td>
                                                <td className="text-center">
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={() => handleTemplateEdit(template)}
                                                        disabled={template.status !== "y"}
                                                    >
                                                        <i className="fa fa-pencil"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {filteredTemplateData.length > 0 && (
                                <Pagination
                                    totalItems={filteredTemplateData.length}
                                    itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                                    currentPage={currentPage}
                                    onPageChange={setCurrentPage}
                                />
                            )}
                        </div>
                    ) : (
                        <form onSubmit={handleTemplateSave}>
                            <div className="row align-items-end">
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">Template Code <span className="text-danger">*</span></label>
                                    <input
                                        type="text"
                                        className="form-control  mt-1"
                                        id="templateCode"
                                        name="templateCode"
                                        placeholder="Template Code"
                                        value={formData.templateCode}
                                        onChange={handleInputChange}
                                        maxLength={TEMPLATE_CODE_MAX_LENGTH}
                                        required
                                    />
                                </div>
                                <div className="col-md-3 mb-3">
                                    <label className="form-label">Template Name <span className="text-danger">*</span></label>
                                    <input
                                        type="text"
                                        className="form-control  mt-1"
                                        id="templateName"
                                        name="templateName"
                                        placeholder="Template Name"
                                        value={formData.templateName}
                                        onChange={handleInputChange}
                                        maxLength={TEMPLATE_NAME_MAX_LENGTH}
                                        required
                                    />
                                </div>
                                <div className="col-md-3 mb-3">
                                    <button
                                        type="submit"
                                        className="btn btn-primary me-2"
                                        disabled={!isFormValid}
                                    >
                                        {editingTemplate ? 'Update' : 'Save'}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            setShowForm(false);
                                            setEditingTemplate(null);
                                            setFormData({ templateCode: "", templateName: "" });
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}

                    {/* Popup Component */}
                    {popupMessage && (
                        <Popup
                            message={popupMessage.message}
                            type={popupMessage.type}
                            onClose={popupMessage.onClose}
                        />
                    )}

                    {/* Confirmation Dialog */}
                    {confirmDialog.isOpen && (
                        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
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
                                            Are you sure you want to {confirmDialog.newStatus === "y" ? 'activate' : 'deactivate'} <strong>
                                                {templateData.find(template => template.id === confirmDialog.applicationId)?.templateName}
                                            </strong>?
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
            </div>
        </div>
    )
}

export default Templatemaster;
