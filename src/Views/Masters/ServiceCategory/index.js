import { useEffect, useState } from "react";
import LoadingScreen from "../../../Components/Loading/index";
import Popup from "../../../Components/popup";
import { MAS_SERVICE_CATEGORY, SAC_CODE_REGISTRATION } from "../../../config/apiConfig";
import { getRequest, postRequest, putRequest } from "../../../service/apiService";
import {
  UPDATE_SERVICE_CATEGORY_SUCC_MSG,
  ADD_SERVICE_CATEGORY_SUCC_MSG,
  FAIL_TO_SAVE_CHANGES,
  FAIL_TO_UPDATE_STS
} from "../../../config/constants";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination"

const ServiceCategoryMaster = () => {
  const [formData, setFormData] = useState({
    serviceCatName: "",
    sacCode: "",
    gstApplicable: false,
    registrationCost: "",
    gstPercent: ""
  });

  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, serviceId: null, newStatus: false })
  const [loading, setLoading] = useState(false);
  const [process, setProcess] = useState(false);
  const [searchQuery, setSearchQuery] = useState("")
  const [serviceCategoryData, setServiceCategoryData] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [isFormValid, setIsFormValid] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [popupMessage, setPopupMessage] = useState(null)
  const [currentItem, setCurrentItem] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageInput, setPageInput] = useState("")

  useEffect(() => {
    fetchServicecategoryData();
  }, []);

  const fetchServicecategoryData = async () => {
    setLoading(true);
    try {
      const data = await getRequest(`${MAS_SERVICE_CATEGORY}/getAll/0`);
      if (data.status === 200 && Array.isArray(data.response)) {
        setServiceCategoryData(data.response);
      } else {
        console.error("Unexpected API response format:", data);
        setServiceCategoryData([]);
      }
    } catch (error) {
      console.error("Error fetching Service Category data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
    setCurrentPage(1)
  }

  const search = searchQuery.trim().toLowerCase();

  const filteredServiceList = serviceCategoryData.filter((item) => {
    const name = item?.serviceCatName?.toLowerCase() || "";
    const sacCode = item?.sacCode?.toLowerCase() || "";
    const cateCode = item?.serviceCateCode?.toLowerCase() || "";
    const status = item?.status === "y" ? "active" : "deactivated";
    const dateObj = item?.lastChgDt ? new Date(item.lastChgDt) : null;
    const dateUS = dateObj ? dateObj.toLocaleDateString("en-US") : "";
    const dateUSNormalized = dateUS.replace(/0/g, "");
    return (
      name.includes(search) ||
      sacCode.includes(search) ||
      cateCode.includes(search) ||
      status.includes(search) ||
      dateUS.toLowerCase().includes(search) ||
      dateUSNormalized.toLowerCase().includes(search)
    );
  });

  const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE
  const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE
  const currentItems = filteredServiceList.slice(indexOfFirst, indexOfLast)

  const handleEdit = (item) => {
    setEditingService(item);
    setShowForm(true);
    setFormData({
      serviceCatName: item.serviceCatName,
      sacCode: item.sacCode,
      gstApplicable: !!item.gstApplicable,
      registrationCost: item.registrationCost ?? "",
      gstPercent: item.gstPercent ?? ""
    });
    setIsFormValid(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setProcess(true);
    try {
      let response;
      const payload = {
        serviceCatName: formData.serviceCatName,
        sacCode: formData.sacCode,
        gstApplicable: formData.gstApplicable,
        gstPercent: formData.gstApplicable ? Number(formData.gstPercent || 0) : 0,
        registrationCost: Number(formData.registrationCost || 0),
      };

      if (editingService) {
        response = await putRequest(`${MAS_SERVICE_CATEGORY}/update/${editingService.id}`, payload);
      } else {
        response = await postRequest(`${MAS_SERVICE_CATEGORY}/save`, payload);
      }

      if (response.status === 200) {
        setPopupMessage({
          message: editingService ? UPDATE_SERVICE_CATEGORY_SUCC_MSG : ADD_SERVICE_CATEGORY_SUCC_MSG,
          type: "success",
          onClose: () => {
            setPopupMessage(null);
            setEditingService(null);
            setShowForm(false);
            setFormData({
              serviceCatName: "",
              sacCode: "",
              gstApplicable: false,
              gstPercent: "",
              registrationCost: "",
            });
            setCurrentPage(1);
          }
        });
      } else {
        throw new Error(response.message || 'Failed to save service category');
      }
    } catch (error) {
      console.error("Error saving service category:", error);
      showPopup(FAIL_TO_SAVE_CHANGES, "error");
    } finally {
      setProcess(false);
    }
  };

  const showPopup = (message, type = "info") => {
    setPopupMessage({
      message,
      type,
      onClose: () => {
        setPopupMessage(null)
      },
    })
  }

  const handleSwitchChange = (id, name, newStatus) => {
    setCurrentItem(name);
    setConfirmDialog({ isOpen: true, serviceId: id, newStatus });
  }

  const handleConfirm = async (confirmed) => {
    if (confirmed && confirmDialog.serviceId !== null) {
      setProcess(true);
      try {
        const response = await putRequest(
          `${MAS_SERVICE_CATEGORY}/updateStatus/${confirmDialog.serviceId}?status=${confirmDialog.newStatus}`
        );

        if (response && response.status === 200) {
          setPopupMessage({
            message: `Service Category ${confirmDialog.newStatus?.toLowerCase() === "y" ? 'activated' : 'deactivated'} successfully!`,
            type: "success",
            onClose: () => {
              setPopupMessage(null);
              fetchServicecategoryData();
              setCurrentPage(1);
            }
          });
        } else {
          throw new Error(response.message || "Failed to update status");
        }
      } catch (error) {
        console.error("Error updating status:", error);
        showPopup(FAIL_TO_UPDATE_STS, "error");
      } finally {
        setProcess(false);
      }
    }
    setConfirmDialog({ isOpen: false, serviceId: null, newStatus: null });
  }

  const handleInputChange = (e) => {
    const { id, value } = e.target
    setFormData((prevData) => ({ ...prevData, [id]: value }))

    if (id === "registrationCost" && value !== "") {
      if (!/^\d*\.?\d*$/.test(value)) return;
    }

    if (id === "gstApplicable") {
      setFormData(prev => ({
        ...prev,
        gstApplicable: value === "true",
        gstPercent: value === "true" ? prev.gstPercent : 0
      }));
      return;
    }

    const updatedFormData = { ...formData, [id]: value }
    setIsFormValid(
      !!updatedFormData.serviceCatName &&
      !!updatedFormData.sacCode &&
      (updatedFormData.gstApplicable === true || updatedFormData.gstApplicable === false)
    )
  }

  const handleSelectChange = (e) => {
    const { id, value } = e.target
    setFormData((prevData) => ({ ...prevData, [id]: value }))

    const updatedFormData = { ...formData, [id]: value }
    setIsFormValid(
      !!updatedFormData.serviceCatName &&
      !!updatedFormData.sacCode &&
      (updatedFormData.gstApplicable === true || updatedFormData.gstApplicable === false)
    )
  }

  const handleRefresh = () => {
    setSearchQuery("")
    setCurrentPage(1)
    fetchServicecategoryData()
  }

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            {loading && (
              <LoadingScreen />
            )}
            <div className="card-header d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                {showForm && <button className="btn-back" title="Back" onClick={() => {
                  setShowForm(false);
                  setFormData({
                    serviceCatName: "",
                    sacCode: "",
                    gstApplicable: false,
                    registrationCost: "",
                    gstPercent: ""
                  });
                  setEditingService(null);
                }}><i className="icofont-arrow-left"></i></button>}
                <h4 className="card-title p-1 mb-0 ps-0">Service Category Master</h4>
              </div>

              <div className="d-flex justify-content-between align-items-center">
                {!showForm && (
                  <>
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
                    <button type="button" className="btn btn-success btn-sm me-2" onClick={() => {
                      setEditingService(null);
                      setFormData({
                        serviceCatName: "",
                        sacCode: "",
                        gstApplicable: false,
                        registrationCost: "",
                        gstPercent: ""
                      });
                      setShowForm(true);
                    }}>
                      <i className="mdi mdi-plus"></i> Add
                    </button>
                    <button type="button" className="btn btn-success btn-sm" onClick={handleRefresh}>
                      <i className="mdi mdi-refresh"></i> Show All
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="card-body">
              {!showForm ? (
                <div className="table-responsive packagelist">
                  <table className="table table-bordered table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Service Category Code</th>
                        <th>Service Category</th>
                        <th>SAC Code</th>
                        <th>Last Changed Date</th>
                        <th>Status</th>
                        <th className="text-center">Edit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.length > 0 ? (
                        currentItems.map((item) => (
                          <tr key={item.id}>
                            <td>{item.serviceCateCode}</td>
                            <td>{item.serviceCatName}</td>
                            <td>{item.sacCode}</td>
                            <td>{new Date(item.lastChgDt).toLocaleDateString()}</td>
                            <td>
                              <div className="form-check form-switch">                                
                                <label
                                  className="form-check-label ps-1"
                                  htmlFor={`switch-${item.id}`}
                                >
                                <input
                                  className="form-check-input me-0 ps-1"
                                  type="checkbox"
                                  checked={item.status?.toLowerCase() === "y"}
                                  onChange={() => handleSwitchChange(item.id, item.serviceCatName, item.status?.toLowerCase() === "y" ? "n" : "y")}
                                  id={`switch-${item.id}`}
                                />
                                  {item.status?.toLowerCase() === "y" ? "Active" : "Deactivated"}
                                </label>
                              </div>
                            </td>
                            <td className="text-center">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => handleEdit(item)}
                                disabled={item.status?.toLowerCase() !== "y"}
                              >
                                <i className="fa fa-pencil"></i>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="text-center">
                            <div className="p-3">
                              <p className="text-muted mb-0">No records found</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <form className="forms row" onSubmit={handleSave}>
                  <div className="row align-items-end">
                    <div className="form-group col-md-3 mb-3">
                      <label className="form-label">
                        Service Category Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="serviceCatName"
                        placeholder="Service Category Name"
                        onChange={handleInputChange}
                        value={formData.serviceCatName}
                        required
                      />
                    </div>
                    <div className="form-group col-md-3 mb-3">
                      <label className="form-label">
                        SAC Code <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="sacCode"
                        placeholder="SAC Code"
                        onChange={handleInputChange}
                        value={formData.sacCode}
                        required
                      />
                    </div>

                    <div className="form-group col-md-3 mb-3">
                      <label className="form-label">
                        GST Applicable <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select"
                        id="gstApplicable"
                        onChange={(e) =>
                          setFormData({ ...formData, gstApplicable: e.target.value === "true" })
                        }
                        value={formData.gstApplicable === true ? "true" : formData.gstApplicable === false ? "false" : ""}
                        required
                      >
                        <option value="">Select GST Applicable</option>
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </select>
                    </div>
                    {formData.gstApplicable === true && (
                      <div className="form-group col-md-3 mb-3">
                        <label className="form-label">
                          GST Percent <span className="text-danger">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className="form-control"
                          id="gstPercent"
                          placeholder="GST Percent"
                          onChange={handleInputChange}
                          value={formData.gstPercent}
                          required
                        />
                      </div>
                    )}
                    {formData.sacCode === SAC_CODE_REGISTRATION && (
                      <div className="form-group col-md-3 mb-3">
                        <label className="form-label">
                          Registration Cost <span className="text-danger">*</span>
                        </label>
                        <input
                          type="number"
                          step="1"
                          min="0"
                          className="form-control"
                          id="registrationCost"
                          placeholder="Registration Amount"
                          onChange={handleInputChange}
                          value={formData.registrationCost}
                          required
                        />
                      </div>
                    )}

                    <div className="col-md-3 mb-3">
                      <button
                      type="submit"
                      className={`btn me-2 ${editingService ? "btn-success" : "btn-primary"}`}
                      disabled={process || !isFormValid}
                    >
                      {editingService ? 'Update' : 'Save'}
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setShowForm(false);
                        setFormData({
                          serviceCatName: "",
                          sacCode: "",
                          gstApplicable: false,
                          registrationCost: "",
                          gstPercent: ""
                        });
                        setEditingService(null);
                      }}
                      disabled={process}
                    >
                      Cancel
                    </button>
                    </div>
                  </div>
                </form>
              )}
              {popupMessage && (
                <Popup message={popupMessage.message} type={popupMessage.type} onClose={popupMessage.onClose} />
              )}
              {confirmDialog.isOpen && (
                <div className="modal d-block" tabIndex="-1" role="dialog" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                  <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title">Confirm Status Change</h5>
                        <button type="button" className="btn-close" onClick={() => handleConfirm(false)} aria-label="Close"></button>
                      </div>
                      <div className="modal-body">
                        <p className="mt-2" style={{ fontSize: "14px" }}>
                          Are you sure you want to {confirmDialog.newStatus?.toLowerCase() === "y" ? "activate" : "deactivate"}{" "}
                          <strong>
                            {currentItem}
                          </strong>
                          ?
                        </p>
                      </div>
                      <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={() => handleConfirm(false)} disabled={process}>
                          No
                        </button>
                        <button type="button" className="btn btn-primary" onClick={() => handleConfirm(true)} disabled={process}>
                          {process ? "Processing..." : "Yes"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!showForm && (
                <Pagination
                  totalItems={filteredServiceList.length}
                  itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                  currentPage={currentPage}
                  onPageChange={setCurrentPage}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ServiceCategoryMaster;