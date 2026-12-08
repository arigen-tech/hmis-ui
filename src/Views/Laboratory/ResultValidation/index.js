import { useState, useEffect, useRef } from "react"
import { useNavigate } from 'react-router-dom'
import { getRequest, putRequest } from "../../../service/apiService"
import {
  PENDING_SAMPLE_HEADERS_FOR_RESULT_VALIDATION_END_URL,
  REQUEST_PARAM_HOSPITAL_ID,
  PENDING_SUB_INVESTIGATIONS_FOR_RESULT_VALIDATION_END_URL,
  REQUEST_PARAM_RESULT_ENTRY_DT_ID,
  REQUEST_PARAM_INVESTIGATION_ID,
  FIXED_VALUE_DROPDOWNS_END_URL,
  REQUEST_PARAM_SUB_INVESTIGATION_ID,
  RESULT_VALIDATE_END_URL,
  REQUEST_PARAM_RESULT_ENTRY_HD_ID,
  PENDING_INVESTIGATIONS_FOR_RESULT_VALIDATION_END_URL,
  REQUEST_PARAM_PAGE,
  REQUEST_PARAM_SIZE,
  RESULT_FLAG_DROPDOWN_END_URL,
  DETECT_RESULT_FLAG_END_URL,
  RESULT_FLAG_DETECT_DEBOUNCE_MS,
  REQUEST_PARAM_RESULT,
  REQUEST_PARAM_NORMAL_RANGE,
  LAB_REPORT_URL_WRT_ORDER_HD,
  REQUEST_PARAM_ORDER_HD_ID,
} from "../../../config/apiConfig"
import LoadingScreen from "../../../Components/Loading"
import Popup from "../../../Components/popup"
import ConfirmationPopup from "../../../Components/ConfirmationPopup"
import { FETCH_RESULT_ENTRY_ERR_MSG, INVALID_PAGE_NO_WARN_MSG, RESULT_ENTRY_WARN_MSG, RESULT_SELECT_WARN_MSG, RESULT_VALIDATE_ERR_MSG, RESULT_VALIDATE_SUCC_MSG, RESULT_VALIDATE_WARN_MSG } from "../../../config/constants"
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import { checkInRange, getResultTextStyle } from "../../../utils/rangeCheckService";
import TemplateResultEditor from "../../Laboratory/TemplateResultEditor"

const ResultValidation = () => {
  const [resultList, setResultList] = useState([])
  const [loading, setLoading] = useState(true)
  const [isSearching, setIsSearching] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [isShowingAll, setIsShowingAll] = useState(true)
  const [searchData, setSearchData] = useState({
    barCodeSearch: "",
    patientName: "",
    mobileNo: "",
  })
  const [popupMessage, setPopupMessage] = useState(null)
  const [confirmationPopup, setConfirmationPopup] = useState({
    show: false,
    message: "",
    type: "success",
    onConfirm: null,
    onCancel: null,
    confirmText: "Yes",
    cancelText: "No",
  });
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedResult, setSelectedResult] = useState(null)
  const [showDetailView, setShowDetailView] = useState(false)
  const [masterValidate, setMasterValidate] = useState(false)
  const [masterReject, setMasterReject] = useState(false)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  // Result flag master dropdown
  const [resultFlagList, setResultFlagList] = useState([])

  // Template (investigationType === "t") editor modal state
  const [showTemplateEditor, setShowTemplateEditor] = useState(false)
  const [editingInvestigationId, setEditingInvestigationId] = useState(null)

  // Debounce timers per row (keyed by row id), for flag re-detection on result change
  const debounceTimersRef = useRef({})

  const itemsPerPage = DEFAULT_ITEMS_PER_PAGE
  const navigate = useNavigate()
  const hospitalId = sessionStorage.getItem("hospitalId")

  // Fetch pending validation headers on component mount
  useEffect(() => {
    fetchPendingValidationHeaders()
  }, []) // Only run once on mount

  // Fetch result flag master list on mount
  useEffect(() => {
    fetchResultFlags()
  }, [])

  // Cleanup any pending debounce timers on unmount
  useEffect(() => {
    return () => {
      Object.values(debounceTimersRef.current).forEach(clearTimeout)
      debounceTimersRef.current = {}
    }
  }, [])

  // Separate effect for page changes without loading screen
  useEffect(() => {
    if (!loading) { // Only fetch if initial load is complete
      fetchPendingValidationHeadersForPageChange()
    }
  }, [currentPage])

  // API call for headers with search filters and pagination (with loading)
  const fetchPendingValidationHeaders = async (isSearchAction = false) => {
    try {
      if (isSearchAction) {
        setIsSearching(true)
      } else {
        setLoading(true)
      }

      let url = `${PENDING_SAMPLE_HEADERS_FOR_RESULT_VALIDATION_END_URL}?${REQUEST_PARAM_HOSPITAL_ID}=${hospitalId}&${REQUEST_PARAM_PAGE}=${currentPage - 1}&${REQUEST_PARAM_SIZE}=${itemsPerPage}`

      if (searchData.patientName) {
        url += `&patientName=${encodeURIComponent(searchData.patientName)}`
      }
      if (searchData.mobileNo) {
        url += `&patientMobileNumber=${encodeURIComponent(searchData.mobileNo)}`
      }

      const data = await getRequest(url);

      console.log("Headers API Response:", data);

      if (data.status === 200 && data.response) {
        const formattedData = formatHeaderData(data.response.content || []);
        setResultList(formattedData);
        setTotalPages(data.response.totalPages || 0);
        setTotalElements(data.response.totalElements || 0);
        // Check if any search filters are applied
        const hasFilters = searchData.patientName || searchData.mobileNo
        setIsShowingAll(!hasFilters)
      } else {
        console.error('Error fetching pending validation headers:', data.message);
        showPopup(FETCH_RESULT_ENTRY_ERR_MSG, 'error')
      }
    } catch (error) {
      console.error('Error fetching pending validation headers:', error);
      showPopup(FETCH_RESULT_ENTRY_ERR_MSG, 'error')
    } finally {
      if (isSearchAction) {
        setIsSearching(false)
      } else {
        setLoading(false)
      }
    }
  };

  // New function for page changes without loading screen
  const fetchPendingValidationHeadersForPageChange = async () => {
    try {
      let url = `${PENDING_SAMPLE_HEADERS_FOR_RESULT_VALIDATION_END_URL}?${REQUEST_PARAM_HOSPITAL_ID}=${hospitalId}&${REQUEST_PARAM_PAGE}=${currentPage - 1}&${REQUEST_PARAM_SIZE}=${itemsPerPage}`

      if (searchData.patientName) {
        url += `&patientName=${encodeURIComponent(searchData.patientName)}`
      }
      if (searchData.mobileNo) {
        url += `&patientMobileNumber=${encodeURIComponent(searchData.mobileNo)}`
      }

      const data = await getRequest(url);

      console.log("Headers API Response:", data);

      if (data.status === 200 && data.response) {
        const formattedData = formatHeaderData(data.response.content || []);
        setResultList(formattedData);
        setTotalPages(data.response.totalPages || 0);
        setTotalElements(data.response.totalElements || 0);
        // Check if any search filters are applied
        const hasFilters = searchData.patientName || searchData.mobileNo
        setIsShowingAll(!hasFilters)
      } else {
        console.error('Error fetching pending validation headers:', data.message);
        showPopup(FETCH_RESULT_ENTRY_ERR_MSG, 'error')
      }
    } catch (error) {
      console.error('Error fetching pending validation headers:', error);
      showPopup(FETCH_RESULT_ENTRY_ERR_MSG, 'error')
    }
  };

  // API call for investigations when row is clicked
  const fetchInvestigations = async (resultEntryHeaderId) => {
    try {
      const data = await getRequest(`${PENDING_INVESTIGATIONS_FOR_RESULT_VALIDATION_END_URL}?${REQUEST_PARAM_RESULT_ENTRY_HD_ID}=${resultEntryHeaderId}`);

      console.log("Investigations API Response:", data);

      if (data.status === 200 && data.response) {
        return data.response;
      } else {
        console.error('Error fetching investigations:', data.message);
        return [];
      }
    } catch (error) {
      console.error('Error fetching investigations:', error);
      return [];
    }
  };

  // API call for sub-investigations
  const fetchSubInvestigations = async (resultEntryDetailId, investigationId) => {
    try {
      const data = await getRequest(`${PENDING_SUB_INVESTIGATIONS_FOR_RESULT_VALIDATION_END_URL}?${REQUEST_PARAM_RESULT_ENTRY_DT_ID}=${resultEntryDetailId}&${REQUEST_PARAM_INVESTIGATION_ID}=${investigationId}`);

      console.log("SubInvestigations API Response:", data);

      if (data.status === 200 && data.response) {
        return data.response;
      } else {
        console.error('Error fetching sub-investigations:', data.message);
        return [];
      }
    } catch (error) {
      console.error('Error fetching sub-investigations:', error);
      return [];
    }
  };

  // API call for fixed values dropdown
  const fetchFixedValues = async (subInvestigationId) => {
    try {
      const data = await getRequest(`${FIXED_VALUE_DROPDOWNS_END_URL}?${REQUEST_PARAM_SUB_INVESTIGATION_ID}=${subInvestigationId}`);

      console.log("Fixed Values API Response:", data);

      if (data.status === 200 && data.response) {
        return data.response;
      } else {
        console.error('Error fetching fixed values:', data.message);
        return [];
      }
    } catch (error) {
      console.error('Error fetching fixed values:', error);
      return [];
    }
  };

  // Fetch result flag master list (id + label options for the dropdown)
  const fetchResultFlags = async () => {
    try {
      const data = await getRequest(`${RESULT_FLAG_DROPDOWN_END_URL}`)
      console.log("Result Flag master response:", data)
      if (data.status === 200 && data.response) {
        setResultFlagList(data.response)
      } else {
        setResultFlagList([])
      }
    } catch (error) {
      console.error("Error fetching result flags:", error)
      setResultFlagList([])
    }
  }

  // Detect the result flag for a given result value against a normal range
  const detectResultFlag = async (result, normalRange) => {
    if (!result || result.trim() === "") return null
    if (!normalRange || normalRange.trim() === "") return null
    try {
      const url = `${DETECT_RESULT_FLAG_END_URL}?${REQUEST_PARAM_RESULT}=${encodeURIComponent(result)}&${REQUEST_PARAM_NORMAL_RANGE}=${encodeURIComponent(normalRange)}`
      const data = await getRequest(url)
      if (data.status === 200 && data.response) {
        return data.response
      }
      return null
    } catch (error) {
      console.error("Error detecting result flag:", error)
      return null
    }
  }

  const formatHeaderData = (apiData) => {
    return apiData.map((item, index) => ({
      id: index + 1,
      resultEntryHeaderId: item.resultEntryHeaderId,
      result_date: formatDate(item.resultDate),
      result_time: formatTime(item.resultTime),
      patient_name: item.patientName || '',
      relation: item.patientRelation || '',
      department: item.mainChargeCodeName || '',
      doctor_name: item.doctorName || '',
      modality: item.subChargeCodeName || '',
      subChargeCodeId: item.subChargeCodeId || 0,
      priority: '',
      age: item.patientAge || '',
      gender: item.patientGender || '',
      clinical_notes: "",
      validated_by: item.validatedBy || '',
      result_entered_by: item.resultEnteredBy || '',
      patientId: item.patientId || 0,
      mobile_no: item.patientPhnNum || '',
      orderHdId: item.orderHdId || 0,
      orderNo: item.orderNo || '',
      // ---- Fields required to build the ABHA payload for ViewDownloadReportWithAbhaLink ----
      birthYear: item.birthYear || '',
      isAbhaLinked: item.isAbhaLinked === true,
      patientAbhaNum: item.patientAbhaNum || '',
      patientAbhaAddress: item.patientAbhaAddress || '',
      // ------------------------------------------------------------------------------------
      investigations: []
    }))
  }

  const formatDate = (dateString) => {
    if (!dateString) return new Date().toLocaleDateString('en-GB');
    try {
      if (typeof dateString === 'string') {
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? new Date().toLocaleDateString('en-GB') : date.toLocaleDateString('en-GB');
      }
      return new Date().toLocaleDateString('en-GB');
    } catch (error) {
      return new Date().toLocaleDateString('en-GB');
    }
  }

  const formatTime = (timeValue) => {
    if (!timeValue) return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    try {
      if (typeof timeValue === 'string') {
        const timeParts = timeValue.split(':');
        if (timeParts.length >= 2) {
          return `${timeParts[0].padStart(2, '0')}:${timeParts[1].padStart(2, '0')}`;
        }
      }
      return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    }
  }

  // ─── Popup (for every API except the validation PUT) ───
  const showPopup = (message, type = "info") => {
    setPopupMessage({
      message,
      type,
      onClose: () => {
        setPopupMessage(null)
      },
    })
  }

  // ─── ConfirmationPopup (exclusively for the validation PUT flow) ───
  const showConfirmationPopup = (
    message,
    type = "success",
    onConfirm = null,
    onCancel = null,
    confirmText = "Yes",
    cancelText = "No"
  ) => {
    setConfirmationPopup({
      show: true,
      message,
      type,
      onConfirm,
      onCancel,
      confirmText,
      cancelText,
    });
  };

  const handleConfirmPopupClose = (confirmed) => {
    const { onConfirm, onCancel } = confirmationPopup;

    // Run the callback FIRST (navigate), THEN reset the popup state — same as OPD
    if (confirmed && onConfirm) onConfirm();
    else if (!confirmed && onCancel) onCancel();

    setConfirmationPopup({
      show: false,
      message: "",
      type: "success",
      onConfirm: null,
      onCancel: null,
      confirmText: "Yes",
      cancelText: "No",
    });
  };

  const handleResultChange = (investigationId, value, selectedFixedId = null) => {
    setSelectedResult((prevResult) => {
      if (!prevResult) return prevResult
      const updatedInvestigations = prevResult.investigations.map((inv) => {
        if (inv.id === investigationId) {
          return {
            ...inv,
            result: value,
            fixedId: selectedFixedId !== undefined ? selectedFixedId : inv.fixedId
          }
        }
        return inv
      })
      return { ...prevResult, investigations: updatedInvestigations }
    })
  }

  const handleSubTestResultChange = (investigationId, subTestId, value, selectedFixedId = null) => {
    setSelectedResult((prevResult) => {
      if (!prevResult) return prevResult
      const updatedInvestigations = prevResult.investigations.map((inv) => {
        if (inv.id === investigationId) {
          const updatedSubTests = inv.subTests.map((subTest) => {
            if (subTest.id === subTestId) {
              return {
                ...subTest,
                result: value,
                fixedId: selectedFixedId !== undefined ? selectedFixedId : subTest.fixedId
              }
            }
            return subTest
          })
          return { ...inv, subTests: updatedSubTests }
        }
        return inv
      })
      return { ...prevResult, investigations: updatedInvestigations }
    })
  }

  // ---------------- Template editor handlers ----------------
  const handleOpenTemplateEditor = (investigation) => {
    setEditingInvestigationId(investigation.id)
    setShowTemplateEditor(true)
  }

  const handleTemplateEditorSave = ({ templateResult, templateCode, templateName }) => {
    if (editingInvestigationId == null) return
    setSelectedResult((prev) => {
      if (!prev) return prev
      const updatedInvestigations = prev.investigations.map((inv) =>
        inv.id === editingInvestigationId
          ? { ...inv, result: templateResult, templateCode, templateName }
          : inv
      )
      return { ...prev, investigations: updatedInvestigations }
    })
  }

  const handleCloseTemplateEditor = () => {
    setShowTemplateEditor(false)
    setEditingInvestigationId(null)
  }

  // Debounced flag re-detection, used only for free-text result inputs
  const scheduleFlagDetection = (item, value, isSubTest, investigationId) => {
    const key = isSubTest ? `${investigationId}-${item.id}` : `${item.id}`

    if (debounceTimersRef.current[key]) {
      clearTimeout(debounceTimersRef.current[key])
    }

    // Empty value → clear the flag immediately, no API call
    if (!value || value.trim() === "") {
      if (isSubTest) {
        handleSubTestValidationChange(investigationId, item.id, "resultFlagId", null)
      } else {
        handleValidationChange(item.id, "resultFlagId", null)
      }
      return
    }

    debounceTimersRef.current[key] = setTimeout(async () => {
      const detected = await detectResultFlag(value, item.normal_range)
      const flagId = detected?.resultFlagId || null

      if (isSubTest) {
        handleSubTestValidationChange(investigationId, item.id, "resultFlagId", flagId)
      } else {
        handleValidationChange(item.id, "resultFlagId", flagId)
      }

      delete debounceTimersRef.current[key]
    }, RESULT_FLAG_DETECT_DEBOUNCE_MS)
  }

  // Immediate flag re-detection, used for the fixed-value dropdown result inputs
  const detectFlagForDropdownResult = async (item, value, isSubTest, investigationId) => {
    const detected = await detectResultFlag(value, item.normal_range)
    const flagId = detected?.resultFlagId || null

    if (isSubTest) {
      handleSubTestValidationChange(investigationId, item.id, "resultFlagId", flagId)
    } else {
      handleValidationChange(item.id, "resultFlagId", flagId)
    }
  }

  const renderResultFlagDropdown = (item, isSubTest = false, investigationId = null) => {
    const isTemplateType = !isSubTest && item.investigationType === "t"

    return (
      <select
        className="form-select"
        style={{ minWidth: "100px" }}
        value={item.resultFlagId || ""}
        disabled={isTemplateType}
        onChange={(e) => {
          const val = e.target.value ? Number(e.target.value) : null
          if (isSubTest && investigationId) {
            handleSubTestValidationChange(investigationId, item.id, "resultFlagId", val)
          } else {
            handleValidationChange(item.id, "resultFlagId", val)
          }
        }}
      >
        <option value="">-- Select --</option>
        {resultFlagList.map((flag) => (
          <option key={flag.resultFlagId} value={flag.resultFlagId}>
            {flag.flagName}
          </option>
        ))}
      </select>
    )
  }

  const renderResultInput = (test, isSubTest = false, investigationId = null) => {
    // Template-type investigation → clickable box that opens the template result editor
    if (!isSubTest && test.investigationType === "t") {
      return (
        <input
          type="text"
          className="form-control"
          readOnly
          style={{ cursor: "pointer", minWidth: "180px", background: "#f8f9fa" }}
          value={test.templateName || (test.result ? "Click to view result" : "Click to enter result")}
          onClick={() => handleOpenTemplateEditor(test)}
          title="Click to open template result editor"
        />
      )
    }

    const resultStyle = getResultTextStyle(test.inRange);

    if (test.comparisonType === 'f' && test.fixedDropdownValues && test.fixedDropdownValues.length > 0) {
      const selectedOption = test.fixedDropdownValues.find(opt => opt.fixedId === test.fixedId);
      const displayValue = selectedOption ? selectedOption.fixedValue : test.result;

      return (
        <div>
          <select
            className="form-select"
            value={test.fixedId || ""}
            onChange={(e) => {
              const selectedFixedId = e.target.value ? parseInt(e.target.value) : null;
              const selectedOption = test.fixedDropdownValues.find(opt => opt.fixedId === selectedFixedId);
              const resultValue = selectedOption ? selectedOption.fixedValue : "";

              if (isSubTest && investigationId) {
                handleSubTestResultChange(investigationId, test.id, resultValue, selectedFixedId);
              } else {
                handleResultChange(test.id, resultValue, selectedFixedId);
              }
              detectFlagForDropdownResult(test, resultValue, isSubTest, investigationId);
            }}
            style={resultStyle}
          >
            <option value="">Select Result</option>
            {test.fixedDropdownValues.map((option) => (
              <option
                key={option.fixedId}
                value={option.fixedId}
              >
                {option.fixedValue}
              </option>
            ))}
          </select>
        </div>
      )
    } else {
      return (
        <input
          type="text"
          className="form-control"
          value={test.result}
          onChange={(e) => {
            const value = e.target.value
            if (isSubTest && investigationId) {
              handleSubTestResultChange(investigationId, test.id, value, null);
            } else {
              handleResultChange(test.id, value, null);
            }
            scheduleFlagDetection(test, value, isSubTest, investigationId);
          }}
          placeholder="Enter result"
          style={resultStyle}
        />
      )
    }
  }

  const renderResultDisplay = (test) => {
    const resultStyle = getResultTextStyle(test.inRange);

    return (
      <input
        type="text"
        className="form-control border-0 bg-transparent"
        value={test.result}
        readOnly
        style={resultStyle}
      />
    )
  }

  const handleSearchChange = (e) => {
    const { id, value } = e.target
    setSearchData((prevData) => ({ ...prevData, [id]: value }))
  }

  const handleSearch = () => {
    setCurrentPage(1)
    fetchPendingValidationHeaders(true)
  }

  const handleShowAll = async () => {
    setSearchData({
      barCodeSearch: "",
      patientName: "",
      mobileNo: "",
    })
    setCurrentPage(1)
    setIsShowingAll(true)

    try {
      setLoading(true)

      let url = `${PENDING_SAMPLE_HEADERS_FOR_RESULT_VALIDATION_END_URL}?${REQUEST_PARAM_HOSPITAL_ID}=${hospitalId}&${REQUEST_PARAM_PAGE}=0&${REQUEST_PARAM_SIZE}=${itemsPerPage}`

      const data = await getRequest(url);

      console.log("All Headers API Response:", data);

      if (data.status === 200 && data.response) {
        const formattedData = formatHeaderData(data.response.content || []);
        setResultList(formattedData);
        setTotalPages(data.response.totalPages || 0);
        setTotalElements(data.response.totalElements || 0);
      } else {
        console.error('Error fetching pending validation headers:', data.message);
        showPopup(FETCH_RESULT_ENTRY_ERR_MSG, 'error')
      }
    } catch (error) {
      console.error('Error fetching pending validation headers:', error);
      showPopup(FETCH_RESULT_ENTRY_ERR_MSG, 'error')
    } finally {
      setLoading(false);
    }
  }

  const handleRowClick = async (result) => {
    try {

      // Fetch investigations for this result entry
      const investigations = await fetchInvestigations(result.resultEntryHeaderId)

      // Process each investigation based on its type
      const processedInvestigations = await Promise.all(investigations.map(async (inv, index) => {
        if (inv.investigationType === 'm') {
          // Fetch sub-investigations for this main investigation
          const subInvestigations = await fetchSubInvestigations(inv.resultEntryDetailsId, inv.investigationId)

          // Process sub-investigations with fixed values if needed
          const processedSubTests = await Promise.all(subInvestigations.map(async (subTest, subIndex) => {
            let fixedDropdownValues = []

            // If comparisonType is 'f', fetch fixed values dropdown
            if (subTest.comparisonType === 'f') {
              fixedDropdownValues = await fetchFixedValues(subTest.subInvestigationId)
            }

            // Calculate inRange for subTest
            const inRange = checkInRange(subTest.result, subTest.normalValue);

            return {
              id: `${index + 1}.${subIndex + 1}`,
              si_no: subInvestigations.length === 1 ? "" : `${index + 1}.${String.fromCharCode(97 + subIndex)}`,
              resultEntryDetailsId: subTest.resultEntryDetailsId || inv.resultEntryDetailsId,
              subInvestigationId: subTest.subInvestigationId,
              investigation: subTest.subInvestigationName,
              sample: inv.sampleName,
              result: subTest.result || "",
              units: subTest.unitName || "",
              normal_range: subTest.normalValue || "",
              remarks: subTest.remarks || "",
              reject: false,
              validate: true,
              comparisonType: subTest.comparisonType || "",
              fixedId: subTest.fixedId || null,
              fixedDropdownValues: fixedDropdownValues,
              generatedSampleId: subTest.generatedSampleId || inv.generatedSampleId || '',
              inRange: inRange,
              resultFlagId: subTest.resultFlagId || null
            }
          }))

          // Calculate inRange for main investigation
          const mainInRange = checkInRange(inv.result, inv.normalValue);

          return {
            id: index + 1,
            si_no: index + 1,
            resultEntryDetailsId: inv.resultEntryDetailsId,
            investigationId: inv.investigationId,
            investigation: inv.investigationName,
            sample: inv.sampleName,
            result: inv.result || "",
            units: inv.unit || '',
            normal_range: inv.normalValue || '',
            remarks: inv.remarks || "",
            reject: false,
            validate: true,
            comparisonType: inv.comparisonType || "",
            fixedId: inv.fixedId || null,
            fixedDropdownValues: inv.fixedDropdownValues || [],
            generatedSampleId: '', // Empty for main investigation (type 'm')
            inRange: mainInRange,
            subTests: processedSubTests
          }
        } else if (inv.investigationType === 't') {
          // ---- Template-type investigation ----
          // Saved template text comes back in inv.result; opened in the template editor
          return {
            id: index + 1,
            si_no: index + 1,
            resultEntryDetailsId: inv.resultEntryDetailsId,
            investigationId: inv.investigationId,
            investigation: inv.investigationName,
            sample: inv.sampleName,
            result: inv.result || "",
            units: inv.unit || '',
            normal_range: inv.normalValue || '',
            remarks: inv.remarks || "",
            reject: false,
            validate: true,
            comparisonType: "",
            fixedId: null,
            fixedDropdownValues: [],
            generatedSampleId: inv.generatedSampleId || '',
            subTests: [],
            resultFlagId: null,
            investigationType: 't',
            // template-specific fields
            templateCode: inv.templateCode || "",
            templateName: inv.templateName || ""
          }
        } else {
          // Single investigation (type 's')
          // Calculate inRange for single investigation
          const inRange = checkInRange(inv.result, inv.normalValue);

          return {
            id: index + 1,
            si_no: index + 1,
            resultEntryDetailsId: inv.resultEntryDetailsId,
            investigationId: inv.investigationId,
            investigation: inv.investigationName,
            sample: inv.sampleName,
            result: inv.result || "",
            units: inv.unit || '',
            normal_range: inv.normalValue || '',
            remarks: inv.remarks || "",
            reject: false,
            validate: true,
            comparisonType: inv.comparisonType || "",
            fixedId: inv.fixedId || null,
            fixedDropdownValues: inv.fixedDropdownValues || [],
            generatedSampleId: inv.generatedSampleId || '',
            inRange: inRange,
            subTests: [],
            resultFlagId: inv.resultFlagId || null
          }
        }
      }))

      const completeResultData = {
        ...result,
        investigations: processedInvestigations
      }

      setSelectedResult(completeResultData)
      setShowDetailView(true)
      setMasterValidate(true)
      setMasterReject(false)
    } catch (error) {
      console.error('Error fetching result details:', error)
      showPopup(FETCH_RESULT_ENTRY_ERR_MSG, 'error')
    }
  }

  const handleBackToList = () => {
    Object.values(debounceTimersRef.current).forEach(clearTimeout)
    debounceTimersRef.current = {}

    // Close template editor if open
    setShowTemplateEditor(false)
    setEditingInvestigationId(null)

    setShowDetailView(false)
    setSelectedResult(null)
    setMasterValidate(false)
    setMasterReject(false)
  }

  const handleValidationChange = (investigationId, field, value) => {
    setSelectedResult((prevResult) => {
      if (!prevResult) return prevResult
      const updatedInvestigations = prevResult.investigations.map((inv) => {
        if (inv.id === investigationId) {
          const updatedInv = { ...inv, [field]: value }

          if (field === 'validate' && value === true) {
            updatedInv.reject = false
          } else if (field === 'reject' && value === true) {
            updatedInv.validate = false
          }

          return updatedInv
        }
        return inv
      })
      updateMasterCheckboxes(updatedInvestigations)
      return { ...prevResult, investigations: updatedInvestigations }
    })
  }

  const handleSubTestValidationChange = (investigationId, subTestId, field, value) => {
    setSelectedResult((prevResult) => {
      if (!prevResult) return prevResult
      const updatedInvestigations = prevResult.investigations.map((inv) => {
        if (inv.id === investigationId) {
          const updatedSubTests = inv.subTests.map((subTest) => {
            if (subTest.id === subTestId) {
              const updatedSubTest = { ...subTest, [field]: value }

              if (field === 'validate' && value === true) {
                updatedSubTest.reject = false
              } else if (field === 'reject' && value === true) {
                updatedSubTest.validate = false
              }

              return updatedSubTest
            }
            return subTest
          })
          return { ...inv, subTests: updatedSubTests }
        }
        return inv
      })
      updateMasterCheckboxes(updatedInvestigations)
      return { ...prevResult, investigations: updatedInvestigations }
    })
  }

  const updateMasterCheckboxes = (investigations) => {
    if (!investigations || investigations.length === 0) {
      setMasterValidate(false)
      setMasterReject(false)
      return
    }

    const allTests = []
    investigations.forEach(inv => {
      if (inv.subTests.length === 0) {
        allTests.push(inv)
      } else {
        allTests.push(...inv.subTests)
      }
    })

    if (allTests.length === 0) {
      setMasterValidate(false)
      setMasterReject(false)
      return
    }

    const allValidated = allTests.every(test => test.validate === true)
    const allRejected = allTests.every(test => test.reject === true)

    setMasterValidate(allValidated)
    setMasterReject(allRejected)
  }

  const handleMasterValidateChange = (checked) => {
    if (selectedResult) {
      setMasterValidate(checked)
      setMasterReject(!checked)

      const updatedInvestigations = selectedResult.investigations.map(inv => ({
        ...inv,
        validate: checked,
        reject: !checked,
        subTests: inv.subTests.map(subTest => ({
          ...subTest,
          validate: checked,
          reject: !checked
        }))
      }))

      setSelectedResult({ ...selectedResult, investigations: updatedInvestigations })
    }
  }

  const handleMasterRejectChange = (checked) => {
    if (selectedResult) {
      setMasterReject(checked)
      setMasterValidate(!checked)

      const updatedInvestigations = selectedResult.investigations.map(inv => ({
        ...inv,
        validate: !checked,
        reject: checked,
        subTests: inv.subTests.map(subTest => ({
          ...subTest,
          validate: !checked,
          reject: checked
        }))
      }))

      setSelectedResult({ ...selectedResult, investigations: updatedInvestigations })
    }
  }

  const handleSubmit = async () => {
    if (!selectedResult) return;

    const hasProcessedInvestigation = selectedResult.investigations.some(inv =>
      inv.validate || inv.reject || inv.subTests.some(subTest => subTest.validate || subTest.reject)
    );

    if (!hasProcessedInvestigation) {
      showPopup(RESULT_VALIDATE_WARN_MSG, "warning");
      return;
    }

    // Button-scoped spinner — NOT the global LoadingScreen
    setIsValidating(true);

    try {
      const validationList = [];

      selectedResult.investigations.forEach(inv => {
        if (inv.subTests && inv.subTests.length > 0) {
          inv.subTests.forEach(subTest => {
            if (subTest.validate || subTest.reject) {
              validationList.push({
                resultEntryDetailsId: subTest.resultEntryDetailsId,
                result: subTest.result || "",
                remarks: subTest.remarks || "",
                validated: subTest.validate === true,
                fixedId: subTest.fixedId || null,
                comparisonType: subTest.comparisonType || "",
                resultFlagId: subTest.resultFlagId || null
              });
            }
          });
        } else {
          if (inv.validate || inv.reject) {
            validationList.push({
              resultEntryDetailsId: inv.resultEntryDetailsId,
              result: inv.result || "",
              remarks: inv.remarks || "",
              validated: inv.validate === true,
              fixedId: inv.fixedId || null,
              comparisonType: inv.comparisonType || "",
              resultFlagId: inv.resultFlagId || null
            });
          }
        }
      });

      if (validationList.length === 0) {
        showPopup(RESULT_SELECT_WARN_MSG, "warning");
        return;
      }

      const requestPayload = {
        resultEntryHeaderId: selectedResult.resultEntryHeaderId,
        validationList: validationList
      };

      console.log("Submitting validation request:", requestPayload);

      const response = await putRequest(`${RESULT_VALIDATE_END_URL}`, requestPayload);
      console.log("Validation API raw response:", response);

      // Defensive extraction of the validation response payload
      const apiBody =
        (response && response.response) ||
        (response && response.data && response.data.response) ||
        (response && response.data) ||
        response ||
        {};

      console.log("Validation extracted apiBody:", apiBody);

      const isSuccess =
        response?.status === 200 ||
        response?.success === true ||
        response?.data?.status === 200;

      if (!isSuccess) {
        // Only non-success → Popup
        showPopup(RESULT_VALIDATE_ERR_MSG, "error");
        return;
      }

      // ✅ Success → ALWAYS ConfirmationPopup (never Popup)
      showConfirmationPopup(
        RESULT_VALIDATE_SUCC_MSG,
        "success",
        () => {
          // onConfirm → navigate FIRST (OPD pattern), then reset state
          const dgOrderHdId = apiBody?.dgOrderHdId;
          const flagValue = String(apiBody?.dgOrderResultStatus ?? "").trim().toLowerCase();

          // If there is no order ID, nothing to navigate to → just refresh
          if (!dgOrderHdId) {
            handleValidationSuccess();
            return;
          }

          const patient = {
            patientId: selectedResult.patientId,
            patientName: selectedResult.patient_name,
            gender: selectedResult.gender,
            birthYear: selectedResult.birthYear,
            abhaNumber: selectedResult.patientAbhaNum,
            abhaAddress: selectedResult.patientAbhaAddress,
          };

          // ABHA link allowed ONLY if header says linked AND validation response says result is ready
          const isAbhaLinked =
            selectedResult.isAbhaLinked === true && flagValue === 'y';

          navigate('/ViewDownloadReportWithAbhaLink', {
            state: {
              reportUrl: `${LAB_REPORT_URL_WRT_ORDER_HD}?${REQUEST_PARAM_ORDER_HD_ID}=${dgOrderHdId}`,
              returnPath: window.location.pathname,
              title: 'Lab Report',
              fileName: 'LabReport',
              patient,
              isAbhaLinked,
              source: apiBody?.source,           // "LAB"
              sourceId: dgOrderHdId,             // dgOrderHdId
              orderDate: apiBody?.orderDate,
            }
          });

          // Reset state AFTER navigate
          setShowDetailView(false);
          setSelectedResult(null);
          setMasterValidate(false);
          setMasterReject(false);
        },
        () => {
          // onCancel → refresh the list
          handleValidationSuccess();
        },
        "View Report",
        "Back to List"
      );
    } catch (error) {
      console.error("Error submitting validation:", error);
      // Exception → Popup (not ConfirmationPopup)
      showPopup(RESULT_VALIDATE_ERR_MSG, "error");
    } finally {
      // Stop the button spinner as soon as the popup opens / error is shown
      setIsValidating(false);
    }
  };

  const handleValidationSuccess = async () => {
    await fetchPendingValidationHeaders();
    setShowDetailView(false);
    setSelectedResult(null);
    setMasterValidate(false);
    setMasterReject(false);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Priority-1":
        return "bg-danger text-white"
      case "Priority-2":
        return "bg-warning text-dark"
      case "Priority-3":
        return "bg-success text-white"
      default:
        return "bg-secondary text-white"
    }
  }

  const handlePageChange = (page) => {
    setCurrentPage(page);
  }

  // Detail View
  if (showDetailView && selectedResult) {
    return (
      <div className="content-wrapper">
        {/* Popup — for every API except the validation PUT */}
        {popupMessage && (
          <Popup
            message={popupMessage.message}
            type={popupMessage.type}
            onClose={popupMessage.onClose}
          />
        )}

        {/* ConfirmationPopup — only for the validation PUT flow */}
        <ConfirmationPopup
          show={confirmationPopup.show}
          message={confirmationPopup.message}
          type={confirmationPopup.type}
          onConfirm={() => handleConfirmPopupClose(true)}
          onCancel={() => handleConfirmPopupClose(false)}
          confirmText={confirmationPopup.confirmText}
          cancelText={confirmationPopup.cancelText}
        />

        {loading && <LoadingScreen />}

        {/* Template Result Editor Modal */}
        {showTemplateEditor &&
          editingInvestigationId != null &&
          (() => {
            const inv = selectedResult.investigations.find(
              (i) => i.id === editingInvestigationId
            )
            if (!inv) return null
            return (
              <TemplateResultEditor
                show={showTemplateEditor}
                onClose={handleCloseTemplateEditor}
                onSave={handleTemplateEditorSave}
                modalityId={selectedResult.subChargeCodeId}
                modalityType={selectedResult.modality}
                initialData={{
                  templateResult: inv.result,
                  templateCode: inv.templateCode,
                  templateName: inv.templateName,
                }}
              />
            )
          })()}

        <div className="row">
          <div className="col-12 grid-margin stretch-card">
            <div className="card form-card">
              <div className="card-header">
                <div className="d-flex justify-content-between align-items-center">
                  <div class="d-flex align-items-center gap-1">
                    <button class="btn-back" title="Back to List" onClick={handleBackToList}><i class="icofont-arrow-left"></i></button>
                    <h4 class="card-title p-2 mb-0">Result Validation</h4>
                  </div>
                </div>
              </div>

              <div className="card-body">
                <div className="mb-3">
                  <div className="subTitle">
                    <h4 className="mb-0">PATIENT DETAILS</h4>
                  </div>
                  <div className="row">
                    <div className="col-md-3 mb-3">
                      <label className="form-label fw-bold">Patient Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedResult.patient_name}
                        readOnly
                      />
                    </div>
                    <div className="col-md-3 mb-3">
                      <label className="form-label fw-bold">Mobile No.</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedResult.mobile_no}
                        readOnly
                      />
                    </div>
                    <div className="col-md-3 mb-3">
                      <label className="form-label fw-bold">Relation</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedResult.relation}
                        readOnly
                      />
                    </div>

                    <div className="col-md-3 mb-3">
                      <label className="form-label fw-bold">Age</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedResult.age}
                        readOnly
                      />
                    </div>
                    <div className="col-md-3 mb-3">
                      <label className="form-label fw-bold">Gender</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedResult.gender}
                        readOnly
                      />
                    </div>

                    <div className="col-9 mb-3">
                      <label className="form-label fw-bold">Clinical Notes</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        value={selectedResult.clinical_notes}
                        readOnly
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className=" mb-4">
                  <div className="subTitle">
                    <h4 className="mb-0">Result Entry Details</h4>
                  </div>
                  <div className="row">
                    <div className="col-md-3">
                      <label className="form-label fw-bold">Result Entry Date/Time</label>
                      <input
                        type="text"
                        className="form-control"
                        value={`${selectedResult.result_date} - ${selectedResult.result_time}`}
                        readOnly
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label fw-bold">Result Entered By</label>
                      <input
                        type="text"
                        className="form-control"
                        value={selectedResult.result_entered_by}
                        readOnly
                      />
                    </div>
                  </div>
                </div>

                <h4 className="fw-semibold mb-2">Investigations</h4>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover" style={{ minWidth: "1300px" }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: "50px" }}>SI No.</th>
                        <th style={{ width: "130px" }}>Sample Id</th>
                        <th style={{ width: "140px" }}>Investigation</th>
                        <th style={{ width: "90px" }}>Sample</th>
                        <th>Result</th>
                        <th style={{ width: "70px" }}>Units</th>
                        <th>Normal Range</th>
                        <th style={{ width: "110px" }}>Result Flag</th>
                        <th style={{ width: "110px" }}>Remarks</th>
                        <th className="text-center" style={{ width: "70px" }}>
                          <div className="d-flex align-items-center justify-content-center">
                            <span className="me-1">Validate</span>
                            <div className="form-check mt-1">
                              <input
                                className="form-check-input border-primary"
                                type="checkbox"
                                checked={masterValidate}
                                onChange={(e) => handleMasterValidateChange(e.target.checked)}
                                style={{ width: "18px", height: "18px", cursor: "pointer" }}
                              />
                            </div>
                          </div>
                        </th>
                        <th className="text-center" style={{ width: "70px" }}>
                          <div className="d-flex align-items-center justify-content-center">
                            <span className="me-1">Reject</span>
                            <div className="form-check mt-1">
                              <input
                                className="form-check-input border-primary"
                                type="checkbox"
                                checked={masterReject}
                                onChange={(e) => handleMasterRejectChange(e.target.checked)}
                                style={{ width: "18px", height: "18px", cursor: "pointer" }}
                              />
                            </div>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedResult.investigations.map((investigation) => (
                        <>
                          {investigation.subTests.length === 0 ? (
                            // Single investigation without sub-tests (type 's')
                            <tr key={investigation.id}>
                              <td>{investigation.si_no}</td>
                              <td>
                                <input
                                  type="text"
                                  className="form-control"
                                  value={investigation.generatedSampleId}
                                  style={{ width: "120px" }}
                                  readOnly
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="form-control"
                                  value={investigation.investigation}
                                  readOnly
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="form-control"
                                  value={investigation.sample}
                                  readOnly
                                />
                              </td>
                              <td>
                                {renderResultInput(investigation)}
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="form-control"
                                  value={investigation.units}
                                  style={{ width: "60px" }}
                                  readOnly
                                />
                              </td>
                              <td>
                                <textarea
                                  className="form-control"
                                  rows="3"
                                  value={investigation.normal_range}
                                  readOnly
                                ></textarea>
                              </td>
                              <td>
                                {renderResultFlagDropdown(investigation)}
                              </td>
                              <td>
                                <input
                                  type="text"
                                  className="form-control bg-transparent"
                                  value={investigation.remarks}
                                  onChange={(e) =>
                                    handleValidationChange(investigation.id, "remarks", e.target.value)
                                  }
                                  placeholder="Enter remarks"
                                />
                              </td>
                              <td className="text-center">
                                <div className="form-check d-flex justify-content-center">
                                  <input
                                    className="form-check-input border-primary"
                                    type="checkbox"
                                    checked={investigation.validate}
                                    onChange={(e) => handleValidationChange(investigation.id, "validate", e.target.checked)}
                                    style={{ width: "20px", height: "20px", cursor: "pointer" }}
                                  />
                                </div>
                              </td>
                              <td className="text-center">
                                <div className="form-check d-flex justify-content-center">
                                  <input
                                    className="form-check-input border-primary"
                                    type="checkbox"
                                    checked={investigation.reject}
                                    onChange={(e) => handleValidationChange(investigation.id, "reject", e.target.checked)}
                                    style={{ width: "20px", height: "20px", cursor: "pointer" }}
                                  />
                                </div>
                              </td>
                            </tr>
                          ) : (
                            // Main investigation with sub-tests (type 'm')
                            <>
                              {/* Main investigation row (header) - NO generatedSampleId */}
                              <tr key={investigation.id} className="table-secondary">
                                <td>{investigation.si_no}</td>
                                <td colSpan="10">
                                  <strong>{investigation.investigation}</strong>
                                </td>
                              </tr>
                              {/* Sub-test rows - show generatedSampleId here */}
                              {investigation.subTests.map((subTest) => (
                                <tr key={subTest.id}>
                                  <td>{subTest.si_no}</td>
                                  <td>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value={subTest.generatedSampleId}
                                      style={{ width: "120px" }}
                                      readOnly
                                    />
                                  </td>
                                  <td className="ps-4">
                                    <input
                                      type="text"
                                      className="form-control"
                                      value={subTest.investigation}
                                      readOnly
                                    />
                                  </td>
                                  <td>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value={subTest.sample}
                                      readOnly
                                    />
                                  </td>
                                  <td>
                                    {renderResultInput(subTest, true, investigation.id)}
                                  </td>
                                  <td>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value={subTest.units}
                                      style={{ width: "60px" }}
                                      readOnly
                                    />
                                  </td>
                                  <td>
                                    <textarea
                                      className="form-control"
                                      rows="1"
                                      value={subTest.normal_range}
                                      readOnly
                                    ></textarea>
                                  </td>
                                  <td>
                                    {renderResultFlagDropdown(subTest, true, investigation.id)}
                                  </td>
                                  <td>
                                    <input
                                      type="text"
                                      className="form-control"
                                      value={subTest.remarks}
                                      onChange={(e) =>
                                        handleSubTestValidationChange(investigation.id, subTest.id, "remarks", e.target.value)
                                      }
                                      placeholder="Enter remarks"
                                    />
                                  </td>
                                  <td className="text-center">
                                    <div className="form-check d-flex justify-content-center">
                                      <input
                                        className="form-check-input border-primary"
                                        type="checkbox"
                                        checked={subTest.validate}
                                        onChange={(e) => handleSubTestValidationChange(investigation.id, subTest.id, "validate", e.target.checked)}
                                        style={{ width: "20px", height: "20px", cursor: "pointer" }}
                                      />
                                    </div>
                                  </td>
                                  <td className="text-center">
                                    <div className="form-check d-flex justify-content-center">
                                      <input
                                        className="form-check-input border-primary"
                                        type="checkbox"
                                        checked={subTest.reject}
                                        onChange={(e) => handleSubTestValidationChange(investigation.id, subTest.id, "reject", e.target.checked)}
                                        style={{ width: "20px", height: "20px", cursor: "pointer" }}
                                      />
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </>
                          )}
                        </>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="d-flex justify-content-between mt-2">
               
                <button class="btn btnOutline" onClick={handleBackToList}><i class="icofont-arrow-left"></i> <span>Back to List</span></button>
               
                  <button
                    className="btn btn-success"
                    onClick={handleSubmit}
                    disabled={isValidating}
                  >
                    {isValidating ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Validating...
                      </>
                    ) : (
                      <>
                        <i className="mdi mdi-check-circle"></i> VALIDATE
                      </>
                    )}
                  </button>
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // List View
  return (
    <>
      <div className="content-wrapper">
        {/* Popup — for every API except the validation PUT */}
        {popupMessage && (
          <Popup
            message={popupMessage.message}
            type={popupMessage.type}
            onClose={popupMessage.onClose}
          />
        )}

        <div className="row">
          <div className="col-12 grid-margin stretch-card">
            <div className="card form-card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h4 className="card-title p-2 mb-0 ps-0">Result Validation</h4>
              </div>

              <div className="card-body">
                {loading ? (
                  <LoadingScreen />
                ) : (
                  <>

                    <form>
                      <div className="row g-4 align-items-end mb-3">
                        <div className="col-md-3">
                          <label className="form-label">Bar Code Search</label>
                          <input
                            type="text"
                            className="form-control"
                            id="barCodeSearch"
                            placeholder="Enter bar code"
                            value={searchData.barCodeSearch}
                            onChange={handleSearchChange}
                          />
                        </div>
                        <div className="col-md-3">
                          <label className="form-label">Patient Name</label>
                          <input
                            type="text"
                            className="form-control"
                            id="patientName"
                            placeholder="Enter patient name"
                            value={searchData.patientName}
                            onChange={handleSearchChange}
                          />
                        </div>
                        <div className="col-md-3">
                          <label className="form-label">Mobile No.</label>
                          <input
                            type="text"
                            className="form-control"
                            id="mobileNo"
                            placeholder="Enter mobile number"
                            maxLength={10}
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={searchData.mobileNo}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, ""); // allow only digits
                              handleSearchChange({
                                target: {
                                  id: "mobileNo",
                                  value
                                }
                              });
                            }}
                          />
                        </div>
                        <div className="col-md-3 d-flex">
                          <button
                            type="button"
                            className="btn btn-primary me-2"
                            onClick={handleSearch}
                            disabled={isSearching}
                          >
                            {isSearching ? (
                              <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Searching...
                              </>
                            ) : (
                              'Search'
                            )}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleShowAll}
                            disabled={isShowingAll}
                          >
                            <i className="mdi mdi-refresh"></i> Show All
                          </button>
                        </div>
                      </div>
                    </form>


                    <div className="badgeStyle d-flex mb-3">
                      <span className="badge bg-danger me-2">Priority-1</span>
                      <span className="badge bg-warning text-dark me-2">Priority-2</span>
                      <span className="badge bg-success">Priority-3</span>
                    </div>

                    <div className="table-responsive packagelist">
                      <table className="table table-bordered table-hover align-middle">
                        <thead className="table-light">
                          <tr>
                            <th>Result Date/Time</th>
                            <th>Patient Name</th>
                            <th>Age/Gender</th>
                            <th>Mobile No</th>
                            <th>Department Name</th>
                            <th>Doctor Name</th>
                            <th>Modality</th>
                            <th>Priority</th>
                          </tr>
                        </thead>
                        <tbody>
                          {resultList.length > 0 ? (
                            resultList.map((item) => (
                              <tr
                                key={item.id}
                                onClick={() => handleRowClick(item)}
                                style={{ cursor: "pointer" }}
                                className="table-row-hover"
                              >
                                <td>{`${item.result_date} - ${item.result_time}`}</td>
                                <td>{item.patient_name}</td>
                                <td>{`${item.age} / ${item.gender}`}</td>
                                <td>{item.mobile_no}</td>
                                <td>{item.department}</td>
                                <td>{item.doctor_name}</td>
                                <td>{item.modality}</td>
                                <td>
                                  <span className={`badge ${getPriorityColor(item.priority)}`}>{item.priority}</span>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="8" className="text-center py-4">
                                No results pending validation found
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {totalPages > 0 && (
                      <Pagination
                        totalItems={totalElements}
                        itemsPerPage={itemsPerPage}
                        currentPage={currentPage}
                        onPageChange={handlePageChange}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>
        {`
          .badgeStyle .badge {
            font-size: 11px;
            font-weight: 600;
            padding: 6px 10px;
            border-radius: 30px;
          }
        `}
      </style>
    </>
  )
}

export default ResultValidation