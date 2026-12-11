import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import DecoupledEditor from "@ckeditor/ckeditor5-build-decoupled-document";
import Popup from "../../../Components/popup";
import LoadingScreen from "../../../Components/Loading";
import { getRequest, postRequest } from "../../../service/apiService";
import { RADIOLOGY_REPORT_SAVE_URL, TEMPLATE_LIST_GET_BY_ID, RADIOLOGY_REPORT_GET_URL, GET_WEASIS_LAUNCH_URL_API, REQUEST_PARAM_STATUS, STATUS_Y, STATUS_S, RADIOLOGY_TEMPLATE_TYPE } from "../../../config/apiConfig";
import { FETCH_PACS_TEMPLATE_ERR_MSG, REPORT_SAVE_FAILED_ERR_MSG, REPORT_SAVED_SUCC_MSG, REPORT_SUBMIT_FAILED_ERR_MSG, REPORT_SUBMITTED_SUCC_MSG } from "../../../config/constants";

const DetailedRadiologyReportPage = ({ reportData: reportDataProp, onBack }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const reportData = reportDataProp || location.state; // Data passed via props or router state

  // State for loading
  const [loading, setLoading] = useState(false);
  const [templateLoading, setTemplateLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isDicomLoading, setIsDicomLoading] = useState(false);
  const [popupMessage, setPopupMessage] = useState(null);
  const [showTemplateSearch, setShowTemplateSearch] = useState(false);

  // Refs for CKEditor & submit redirect timeout
  const reportEditorRef = useRef(null);
  const reportInclusionRef = useRef(null);
  const submitTimeoutRef = useRef(null);
  const templateBlurTimerRef = useRef(null);

  // Form data state - populated from passed data
  const [formData, setFormData] = useState({
    // Patient Details
    uhid: reportData?.uhid || "",
    patientName: reportData?.patientName || "",
    age:
      reportData?.age !== undefined && reportData?.age !== null
        ? String(reportData.age).replace("Y", "").trim()
        : "",
    gender: reportData?.gender || "",
    mobileNo: reportData?.contactNo || "",
    // Report Content
    reportContent: "",
    // Template Details
    templateCode: "",
    templateName: "",
    modalityType: reportData?.modality || "",
    // IDs
    radOrderDtId: reportData?.radOrderDtId || "",
    modalityId: reportData?.modalityId || ""
  });

  // Investigation Details from passed data
  const investigationDetails = {
    accessionNo: reportData?.accessionNo || "",
    modality: reportData?.modality || "",
    investigationName: reportData?.investigationName || "",
    orderDate: reportData?.orderDate || "",
    orderTime: reportData?.orderTime || "",
    studyDate: reportData?.studyDate || "",
    studyTime: reportData?.studyTime || ""
  };

  // Template data state
  const [templateData, setTemplateData] = useState([]);
  const [templateSearchQuery, setTemplateSearchQuery] = useState("");

  // Fetch template data based on modalityId
  const fetchTemplateData = async () => {
    if (!formData.modalityId) return;

    try {
      setTemplateLoading(true);
      const response = await getRequest(`${TEMPLATE_LIST_GET_BY_ID}/${formData.modalityId}/${RADIOLOGY_TEMPLATE_TYPE}`);

      if (response?.status === 200 && response?.response) {
        setTemplateData(response.response);
      } else {
        setTemplateData([]);
      }
    } catch (error) {
      console.error("Error fetching template data:", error);
      showPopup(FETCH_PACS_TEMPLATE_ERR_MSG, "error");
      setTemplateData([]);
    } finally {
      setTemplateLoading(false);
    }
  };

  // Fetch saved report details based on radOrderDtId
  const fetchSavedReport = async () => {
    if (!formData.radOrderDtId) return;

    try {
      setLoading(true);
      const response = await getRequest(`${RADIOLOGY_REPORT_GET_URL}?radOrderDtId=${formData.radOrderDtId}`);

      if (response?.status === 200 && response?.response && response.response.reportDesc) {
        const savedReport = response.response;
        setFormData(prev => ({
          ...prev,
          reportContent: savedReport.reportDesc || ""
        }));
      }
    } catch (error) {
      console.error("Error fetching saved report:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch templates and saved report when component mounts
  useEffect(() => {
    if (formData.radOrderDtId) {
      fetchSavedReport();
    }
    if (formData.modalityId) {
      fetchTemplateData();
    }
    return () => {
      if (submitTimeoutRef.current) {
        clearTimeout(submitTimeoutRef.current);
      }
      if (templateBlurTimerRef.current) {
        clearTimeout(templateBlurTimerRef.current);
      }
    };
  }, [formData.modalityId, formData.radOrderDtId]);

  // Filter templates based on search query
  const filteredTemplates = templateData.filter(template =>
    template.templateName?.toLowerCase().includes(templateSearchQuery.toLowerCase()) ||
    template.templateCode?.toLowerCase().includes(templateSearchQuery.toLowerCase())
  );

  // Handle template selection (clears existing manual/previous content and applies template content)
  const handleTemplateSelect = (template) => {
    if (templateBlurTimerRef.current) {
      clearTimeout(templateBlurTimerRef.current);
    }
    const nextContent = template?.templateText ?? template?.templateDescription ?? "";
    if (reportEditorRef.current) {
      reportEditorRef.current.setData("");
      if (nextContent) {
        reportEditorRef.current.setData(nextContent);
      }
    }
    setFormData(prev => ({
      ...prev,
      reportContent: nextContent,
      templateCode: template.templateCode || "",
      templateName: template.templateName || ""
    }));
    setTemplateSearchQuery(template.templateName || "");
    setShowTemplateSearch(false);
  };

  // Handle template search
  const handleTemplateSearch = (e) => {
    const value = e.target.value;
    setTemplateSearchQuery(value);
    setShowTemplateSearch(true);
    if (!value.trim()) {
      setFormData(prev => ({
        ...prev,
        templateCode: "",
        templateName: ""
      }));
    }
  };

  // Clear report content & selected template so user can enter fresh manual result
  const handleClearReportContent = () => {
    if (reportEditorRef.current) {
      reportEditorRef.current.setData("");
    }
    setFormData(prev => ({
      ...prev,
      reportContent: "",
      templateCode: "",
      templateName: ""
    }));
    setTemplateSearchQuery("");
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle CKEditor change
  const handleReportEditorChange = (event, editor) => {
    const data = editor.getData();
    setFormData(prev => ({ ...prev, reportContent: data }));
  };

  // Prepare payload for API - Updated to match RadiologyReportRequest
  const preparePayload = () => {
    const latestContent = reportEditorRef.current
      ? reportEditorRef.current.getData()
      : formData.reportContent;
    return {
      radOrderDtId: formData.radOrderDtId,
      reportDesc: latestContent
    };
  };

  // Handle save (status = 's')
  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = preparePayload();

      // Call API to save report with status 's'
      const response = await postRequest(`${RADIOLOGY_REPORT_SAVE_URL}?${REQUEST_PARAM_STATUS}=${STATUS_S.toLowerCase()}`, payload);

      if (response?.status === 200 || response?.status === 201) {
        showPopup(REPORT_SAVED_SUCC_MSG, "success");
      } else {
        showPopup(REPORT_SAVE_FAILED_ERR_MSG, "error");
      }
    } catch (error) {
      console.error("Error saving report:", error);
      showPopup(REPORT_SAVE_FAILED_ERR_MSG, "error");
    } finally {
      setSaving(false);
    }
  };

  // Handle submit (status = 'y')
  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const payload = preparePayload();

      // Call API to submit report with status 'y'
      const response = await postRequest(`${RADIOLOGY_REPORT_SAVE_URL}?${REQUEST_PARAM_STATUS}=${STATUS_Y.toLowerCase()}`, payload);

      if (response?.status === 200 || response?.status === 201) {
        showPopup(REPORT_SUBMITTED_SUCC_MSG, "success");
        // Navigate back after successful submit
        submitTimeoutRef.current = setTimeout(() => handleBack(true), 2000);
      } else {
        showPopup(REPORT_SUBMIT_FAILED_ERR_MSG, "error");
      }
    } catch (error) {
      console.error("Error submitting report:", error);
      showPopup(REPORT_SUBMIT_FAILED_ERR_MSG, "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle back
  const handleBack = (shouldRefresh = false) => {
    if (typeof onBack === "function") {
      onBack(shouldRefresh);
    } else {
      navigate(-1);
    }
  };

  // Show popup
  const showPopup = (message, type = 'info') => {
    setPopupMessage({
      message,
      type,
      onClose: () => {
        setPopupMessage(null);
      }
    });
  };

  // Handle view study link click
  const handleViewStudy = async () => {
    const uhid = formData.uhid || reportData?.uhidNo || "";
    const orderNo = investigationDetails.accessionNo || "";

    if (!uhid || !orderNo) {
      showPopup("Missing UHID or Accession No for DICOM study.", "warning");
      return;
    }

    try {
      setIsDicomLoading(true);

      const params = new URLSearchParams({
        uhid,
        orderNo,
      });

      const response = await getRequest(
        `${GET_WEASIS_LAUNCH_URL_API}?${params.toString()}`
      );

      const payload = response?.response ?? response;
      const weasisUrl = payload?.weasisUrl;

      if (!weasisUrl) {
        console.error("Weasis launch response missing weasisUrl:", response);
        showPopup(
          `No DICOM study found for ${formData.patientName || "this patient"}.`,
          "info"
        );
        return;
      }

      window.open(weasisUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Error launching Weasis:", error);
      showPopup("Failed to open DICOM study. Please try again.", "error");
    } finally {
      setIsDicomLoading(false);
    }
  };

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <div class="d-flex align-items-center gap-1">
                <button class="btn-back" title="Back" onClick={() => handleBack(false)}><i class="icofont-arrow-left"></i></button>
                <h4 class="card-title p-2 mb-0">Detailed Radiology Report</h4>
              </div>
            </div>

            <div className="card-body innerCard">
              {loading ? (
                <LoadingScreen />
              ) : (
                <>
                  {/* Patient Details Section - Simplified */}
                  <div className="card mb-4">
                    <div className="card-header bg-light py-2">
                      <h6 className="mb-0 fw-bold">Patient Details</h6>
                    </div>
                    <div className="card-body">
                      <div className="table-responsive">
                        <table className="table table-borderless mb-0">
                          <tbody>
                            <tr>
                              <td className="fw-bold" style={{ width: '15%' }}>UHID</td>
                              <td style={{ width: '35%' }}>{formData.uhid}</td>
                              <td className="fw-bold" style={{ width: '15%' }}>Patient Name</td>
                              <td style={{ width: '35%' }}>{formData.patientName}</td>
                            </tr>
                            <tr>
                              <td className="fw-bold">Age/Gender</td>
                              <td>{formData.age} / {formData.gender}</td>
                              <td className="fw-bold">Mobile No</td>
                              <td>{formData.mobileNo}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>


                  {/* Investigation Details Section - Simplified */}
                  <div className="card mb-4">
                    <div className="card-header bg-light py-2">
                      <h6 className="mb-0 fw-bold">Investigation Details</h6>
                    </div>
                    <div className="card-body">
                      <div className="table-responsive">
                        <table className="table table-borderless mb-0">
                          <tbody>
                            <tr>
                              <td className="fw-bold" style={{ width: '15%' }}>Accession No</td>
                              <td style={{ width: '35%' }}>{investigationDetails.accessionNo}</td>
                              <td className="fw-bold" style={{ width: '15%' }}>Modality</td>
                              <td style={{ width: '35%' }}>
                                <span>{investigationDetails.modality}</span>
                              </td>
                            </tr>
                            <tr>
                              <td className="fw-bold">Investigation Name</td>
                              <td>{investigationDetails.investigationName}</td>
                              <td className="fw-bold">Order Date/Time</td>
                              <td>{investigationDetails.orderDate} {investigationDetails.orderTime}</td>
                            </tr>
                            <tr>
                              <td className="fw-bold">Study Date/Time</td>
                              <td>{investigationDetails.studyDate} {investigationDetails.studyTime}</td>
                              <td className="fw-bold">View Study</td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-link p-0"
                                  onClick={handleViewStudy}
                                  disabled={isDicomLoading}
                                  style={{ textDecoration: 'underline' }}
                                >
                                  {isDicomLoading ? (
                                    <>
                                      <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
                                      Opening...
                                    </>
                                  ) : (
                                    <>
                                      <i className="mdi mdi-file-image"></i> Click to View
                                    </>
                                  )}
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Report Section */}
                  <div className="card mb-4">
                    <div className="card-header bg-light py-2">
                      <h6 className="mb-0 fw-bold">Radiology Report</h6>
                    </div>
                    <div className="card-body">
                      {/* Template Search */}
                      <div className="row mb-3">
                        <div className="col-md-6 position-relative">
                          <label className="form-label fw-bold">Search Template</label>
                          {templateLoading ? (
                            <div className="text-center py-2">
                              <div className="spinner-border spinner-border-sm text-primary" role="status">
                                <span className="visually-hidden">Loading templates...</span>
                              </div>
                              <span className="ms-2">Loading templates...</span>
                            </div>
                          ) : (
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Type template name..."
                              value={templateSearchQuery}
                              onChange={handleTemplateSearch}
                              onFocus={() => {
                                if (templateBlurTimerRef.current) {
                                  clearTimeout(templateBlurTimerRef.current);
                                }
                                setShowTemplateSearch(true);
                              }}
                              onBlur={() => {
                                templateBlurTimerRef.current = setTimeout(() => {
                                  setShowTemplateSearch(false);
                                }, 150);
                              }}
                              disabled={templateData.length === 0}
                            />
                          )}
                          {showTemplateSearch && templateData.length > 0 && (
                            <div className="position-absolute w-100 mt-1 bg-white border rounded shadow-sm" style={{ zIndex: 1000, maxHeight: '200px', overflowY: 'auto' }}>
                              {filteredTemplates.length > 0 ? (
                                filteredTemplates.map(template => (
                                  <div
                                    key={template.pacsTemplateId || template.id}
                                    className="p-2 border-bottom hover-bg-light"
                                    onMouseDown={(e) => e.preventDefault()}
                                    onClick={() => handleTemplateSelect(template)}
                                    style={{ cursor: 'pointer' }}
                                  >
                                    <div className="fw-bold">{template.templateName}</div>
                                    <small className="text-muted">Code: {template.templateCode}</small>
                                  </div>
                                ))
                              ) : (
                                <div className="p-2 text-muted">No templates found</div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Template Details */}
                      <div className="row mb-1">
                        <div className="col-md-4">
                          <div className="mb-3">
                            <label className="form-label fw-bold">Template Code</label>
                            <input
                              type="text"
                              className="form-control"
                              name="templateCode"
                              value={formData.templateCode}
                              onChange={handleChange}
                              readOnly
                            />
                          </div>
                        </div>
                        <div className="col-md-4">
                          <div className="mb-3">
                            <label className="form-label fw-bold">Template Name</label>
                            <input
                              type="text"
                              className="form-control"
                              name="templateName"
                              value={formData.templateName}
                              onChange={handleChange}
                              readOnly
                            />
                          </div>
                        </div>
                        <div className="col-4">
                          <div className="mb-3">
                            <label className="form-label fw-bold">Modality Type</label>
                            <input
                              type="text"
                              className="form-control"
                              value={investigationDetails.modality}
                              readOnly
                            />
                          </div>
                        </div>
                      </div>
                      {/* Report Content - CKEditor */}
                      <div className="mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <label className="form-label fw-bold mb-0">Report Content</label>
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={handleClearReportContent}
                            disabled={saving || submitting}
                          >
                            Clear
                          </button>
                        </div>
                        <div
                          onClick={(e) => {
                            if (e.target === e.currentTarget) {
                              reportEditorRef.current?.editing?.view?.focus();
                            }
                          }}
                          style={{
                            border: "1px solid #ced4da",
                            borderRadius: "6px",
                            padding: "8px",
                            backgroundColor: "#fff",
                            minHeight: "350px",
                            cursor: "text"
                          }}
                        >
                          <div ref={reportInclusionRef}></div>
                          <CKEditor
                            editor={DecoupledEditor}
                            data={formData.reportContent}
                            config={{
                              toolbar: { shouldNotGroupWhenFull: true },
                              alignment: {
                                options: ["left", "center", "right", "justify"],
                              },
                              placeholder: "Enter radiology report content...",
                            }}
                            onReady={(editor) => {
                              reportEditorRef.current = editor;
                              editor.editing.view.change((writer) => {
                                writer.setStyle(
                                  "min-height",
                                  "280px",
                                  editor.editing.view.document.getRoot(),
                                );
                              });
                              if (reportInclusionRef.current) {
                                reportInclusionRef.current.innerHTML = "";
                                reportInclusionRef.current.appendChild(
                                  editor.ui.view.toolbar.element,
                                );
                              }
                            }}
                            onChange={handleReportEditorChange}
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="d-flex justify-content-end gap-3">
                      <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => handleBack(false)}
                          disabled={saving || submitting}
                        ><i className="mdi mdi-cancel"></i> Cancel</button>
                        <button
                          type="button"
                          className="btn btn-success"
                          onClick={handleSave}
                          disabled={saving || submitting || templateLoading}
                        >
                          {saving ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <i className="mdi mdi-content-save"></i> Save
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={handleSubmit}
                          disabled={saving || submitting || templateLoading}
                        >
                          {submitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" />
                              Submitting...
                            </>
                          ) : (
                            <>
                              <i className="mdi mdi-check"></i> Submit
                            </>
                          )}
                        </button>
                        
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Popup Message */}
              {popupMessage && (
                <Popup
                  message={popupMessage.message}
                  type={popupMessage.type}
                  onClose={popupMessage.onClose}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailedRadiologyReportPage;