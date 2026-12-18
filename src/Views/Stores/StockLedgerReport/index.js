import { useState, useEffect, useRef } from "react";
import LoadingScreen from "../../../Components/Loading";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../Components/Pagination";
import Popup from "../../../Components/popup";
import PdfViewer from "../../../Components/PdfViewModel/PdfViewer";
import { getRequest } from "../../../service/apiService";
import { INVENTORY, ALL_REPORTS, REQUEST_PARAM_HOSPITAL_ID, REQUEST_PARAM_DEPARTMENT_ID, GET_ALL_ITEMS_BY_NAME, REQUEST_PARAM_KEYWORD, REQUEST_PARAM_PAGE, REQUEST_PARAM_SIZE, REQUEST_PARAM_SECTION_CODE, SECTION_CODE_FOR_DRUGS } from "../../../config/apiConfig";

const StoreStockLedgerReport = () => {
  // State for form inputs
  const [itemName, setItemName] = useState("");
  const [itemType, setItemType] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [batchNo, setBatchNo] = useState("");
  const [batchOptions, setBatchOptions] = useState([]);

  // State for pagination and search
  const [currentPage, setCurrentPage] = useState(0);
  const [reportData, setReportData] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showReport, setShowReport] = useState(false);

  // State for PDF operations
  const [pdfUrl, setPdfUrl] = useState(null);
  const [isViewLoading, setIsViewLoading] = useState(false);
  const [isPrintLoading, setIsPrintLoading] = useState(false);

  // State for item dropdown with debounce
  const [itemDropdown, setItemDropdown] = useState([]);
  const [itemSearch, setItemSearch] = useState("");
  const [itemPage, setItemPage] = useState(0);
  const [itemLastPage, setItemLastPage] = useState(true);
  const [isBatchLoading, setIsBatchLoading] = useState(false);
  const [showItemDropdown, setShowItemDropdown] = useState(false);

  // State for batch custom dropdown
  const [batchDropdownOpen, setBatchDropdownOpen] = useState(false);

  // State for popup messages
  const [popupMessage, setPopupMessage] = useState(null);

  // Refs for debounce and dropdown
  const debounceItemRef = useRef(null);
  const dropdownItemRef = useRef(null);
  const batchDropdownRef = useRef(null);

  const hospitalId = sessionStorage.getItem("hospitalId");
  const departmentId = sessionStorage.getItem("departmentId");

  // Check if both required fields are selected
  const isSearchEnabled = () => {
    return selectedItem?.itemId && batchNo?.trim() !== "";
  };

  // Fetch stock ledger report data from API
  const fetchStockLedgerReport = async (page = 0) => {
    try {
      setSearchLoading(true);

      const params = new URLSearchParams({
        page: page,
        size: DEFAULT_ITEMS_PER_PAGE
      });
      if (hospitalId) params.append('hospitalId', hospitalId);
      if (selectedItem?.itemId) params.append('itemId', selectedItem.itemId);
      if (batchNo) params.append('batchNo', batchNo);

      const response = await getRequest(`${INVENTORY}/storeStockLedger?${params.toString()}`);

      if (response?.response) {
        const mappedData = mapApiData(response.response.content);
        setReportData(mappedData);
        setTotalPages(response.response.totalPages);
        setTotalElements(response.response.totalElements);
        setShowReport(true);
      } else {
        resetReportData();
      }
    } catch (error) {
      console.error("Error fetching stock ledger report:", error);
      showPopup("Failed to fetch stock ledger report", "error");
      resetReportData();
    } finally {
      setSearchLoading(false);
      setIsSearching(false);
    }
  };

  // Reset report data to initial state
  const resetReportData = () => {
    setReportData([]);
    setTotalPages(0);
    setTotalElements(0);
    setShowReport(true);
  };

  // Handle pagination page change
  const handlePageChange = (page) => {
    const newPage = page - 1;
    setCurrentPage(newPage);

    if (isSearchMode && isSearchEnabled()) {
      fetchStockLedgerReport(newPage);
    }
  };

  // Map API data to match table structure
  const mapApiData = (apiData) => {
    return apiData.map(item => ({
      id: item.ledgerId,
      date: formatDateForDisplay(item.createdDate),
      transactionType: item.txnType,
      referenceNo: item.referenceNum || "-",
      transactionReason: item.txnSource || "-",
      qtyBefore: item.qtyBefore || 0,
      qtyIn: item.qtyIn || 0,
      qtyOut: item.qtyOut || 0,
      qtyAfter: item.qtyAfter || 0,
      remarks: item.remarks
    }));
  };

  // Format date from "2026-01-28T15:34:04.336584" to "28/01/2026"
  const formatDateForDisplay = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Format date for display (YYYY-MM-DD to DD/MM/YYYY)
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Fetch items from API with debounce
  const fetchItems = async (page, searchText = "") => {
    try {
      const params = new URLSearchParams();

      if (itemType === "drug") {
        params.append([REQUEST_PARAM_SECTION_CODE], SECTION_CODE_FOR_DRUGS);
      }

      params.append([REQUEST_PARAM_KEYWORD], searchText);
      params.append([REQUEST_PARAM_PAGE], page);
      params.append([REQUEST_PARAM_SIZE], DEFAULT_ITEMS_PER_PAGE);

      const url = `${GET_ALL_ITEMS_BY_NAME}?${params.toString()}`;
      const data = await getRequest(url);

      if (data.status === 200 && data.response?.content) {
        return {
          list: data.response.content,
          last: data.response.last,
          totalPages: data.response.totalPages,
          totalElements: data.response.totalElements
        };
      }
      return { list: [], last: true, totalPages: 0, totalElements: 0 };
    } catch (error) {
      console.error("Error fetching items:", error);
      return { list: [], last: true, totalPages: 0, totalElements: 0 };
    }
  };

  // Fetch batches for selected item
  const fetchBatches = async (itemId) => {
    try {
      setIsBatchLoading(true);
      const url = `${INVENTORY}/item/batches/${itemId}?${REQUEST_PARAM_HOSPITAL_ID}=${hospitalId}&${REQUEST_PARAM_DEPARTMENT_ID}=${departmentId}`;
      const data = await getRequest(url);

      if (data.status === 200 && data.response) {
        return data.response;
      }
      return [];
    } catch (error) {
      console.error("Error fetching batches:", error);
      showPopup("Failed to load batches", "error");
      return [];
    } finally {
      setIsBatchLoading(false);
    }
  };

  // Handle item search with debounce
  const handleItemSearch = (value) => {
    setItemSearch(value);
    setItemName(value);

    // Clear selections when user types
    if (!value.trim() || (selectedItem && !value.includes(selectedItem.nomenclature))) {
      setSelectedItem(null);
      setBatchOptions([]);
      setBatchNo("");
    }

    // Debounce API call
    if (debounceItemRef.current) clearTimeout(debounceItemRef.current);
    debounceItemRef.current = setTimeout(async () => {
      if (!value.trim()) {
        setItemDropdown([]);
        setShowItemDropdown(false);
        return;
      }
      const result = await fetchItems(0, value);
      setItemDropdown(result.list);
      setItemLastPage(result.last);
      setItemPage(0);
      setShowItemDropdown(true);
    }, 700);
  };

  // Load first page of items for dropdown
  const loadFirstItemPage = async () => {
    if (!itemSearch.trim()) return;
    const result = await fetchItems(0, itemSearch);
    setItemDropdown(result.list);
    setItemLastPage(result.last);
    setItemPage(0);
    setShowItemDropdown(true);
  };

  // Load more items for infinite scroll
  const loadMoreItems = async () => {
    if (itemLastPage) return;
    const nextPage = itemPage + 1;
    const result = await fetchItems(nextPage, itemSearch);
    setItemDropdown(prev => [...prev, ...result.list]);
    setItemLastPage(result.last);
    setItemPage(nextPage);
  };

  // Handle item selection from dropdown
  const handleItemSelect = async (item) => {
    setItemName(item.nomenclature);
    setSelectedItem(item);
    setShowItemDropdown(false);
    setBatchOptions([]);
    setBatchNo("");

    // Fetch batches for selected item
    try {
      const batches = await fetchBatches(item.itemId);
      setBatchOptions(batches);
    } catch (error) {
      console.error("Error loading batches:", error);
    }
  };

  // Handle batch selection from custom dropdown
  const handleBatchSelect = (batch) => {
    setBatchNo(batch.batchName);
    setBatchDropdownOpen(false);
  };

  // Handle click outside dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownItemRef.current && !dropdownItemRef.current.contains(e.target)) {
        setShowItemDropdown(false);
      }
      if (batchDropdownRef.current && !batchDropdownRef.current.contains(e.target)) {
        setBatchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Show popup message
  const showPopup = (message, type = "info") => {
    setPopupMessage({
      message,
      type,
      onClose: () => setPopupMessage(null),
    });
  };

  // Handle search button click
  const handleSearch = () => {
    if (!isSearchEnabled()) {
      showPopup("Please select both Item and Batch", "warning");
      return;
    }
    setIsSearching(true);
    setCurrentPage(0);
    setIsSearchMode(true);
    fetchStockLedgerReport(0);
  };

  // Generate PDF report - Updated to match ViewDownLoadReport pattern
  const generatePdfReport = async (flag) => {
    if (!isSearchEnabled()) {
      showPopup("Please select both Item and Batch", "warning");
      return;
    }

    try {
      if (flag === "d") {
        setIsViewLoading(true);
      } else {
        setIsPrintLoading(true);
      }

      // Construct the report URL with parameters
      const params = new URLSearchParams({
        hospitalId: hospitalId,
        departmentId: departmentId,
        itemId: selectedItem.itemId,
        batchNo: batchNo,
        flag: flag
      });

      const reportUrl = `${ALL_REPORTS}/stockMovement?${params.toString()}`;

      // Fetch the PDF
      const response = await fetch(reportUrl, {
        method: "GET",
        headers: {
          Accept: "application/pdf",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch report");
      }

      const blob = await response.blob();
      const fileURL = window.URL.createObjectURL(blob);

      if (flag === "d") {
        // For view/download, set the PDF URL to display in PdfViewer
        setPdfUrl(fileURL);
      } else {
        // For print, open in new window and print
        const printWindow = window.open(fileURL);
        printWindow.onload = () => printWindow.print();
      }
    } catch (err) {
      console.error("Error generating PDF:", err);
      showPopup("Unable to generate report", "error");
    } finally {
      if (flag === "d") {
        setIsViewLoading(false);
      } else {
        setIsPrintLoading(false);
      }
    }
  };

  // Handle view report button
  const handleViewReport = () => generatePdfReport("d");

  // Handle print report button
  const handlePrintReport = () => generatePdfReport("p");

  // Reset all form and report data
  const handleReset = () => {
    setItemName("");
    setItemType("");
    setSelectedItem(null);
    setItemSearch("");
    setItemDropdown([]);
    setBatchNo("");
    setBatchOptions([]);
    setShowReport(false);
    setReportData([]);
    setCurrentPage(0);
    setTotalPages(0);
    setTotalElements(0);
    setIsSearchMode(false);
    setPdfUrl(null);
    setShowItemDropdown(false);
    setIsSearching(false);
  };

  return (
    <>
      <div className="content-wrapper">
        {popupMessage && (
          <Popup
            message={popupMessage.message}
            type={popupMessage.type}
            onClose={popupMessage.onClose}
          />
        )}

        {pdfUrl && (
          <PdfViewer
            pdfUrl={pdfUrl}
            onClose={() => setPdfUrl(null)}
            name={`Stock Ledger Report - ${selectedItem?.nomenclature || 'Item'}`}
          />
        )}

        <div className="row">
          <div className="col-12 grid-margin stretch-card">
            <div className="card form-card">
              <div className="card-header">
                <h4 className="card-title p-1 mb-0 ps-0">Store Stock Ledger Report</h4>
              </div>
              <div className="card-body">
                {/* Search Form */}
                <div className="row mb-4">
                  <div className="col-md-3">
                    <label className="form-label fw-bold">Item Type <span className="text-danger">*</span></label>
                    <select
                      className="form-select"
                      value={itemType}
                      onChange={(e) => {
                        const nextValue = e.target.value;
                        setItemType(nextValue);
                        setItemName("");
                        setSelectedItem(null);
                        setItemSearch("");
                        setItemDropdown([]);
                        setBatchOptions([]);
                        setBatchNo("");
                        setShowItemDropdown(false);
                      }}
                    >
                      <option value="">Select Item Type</option>
                      <option value="drug">Drug</option>
                      <option value="nondrug">Non Drug</option>
                    </select>
                  </div>

                  <div className="form-group col-md-3 position-relative" ref={dropdownItemRef}>
                    <label className="form-label fw-bold">Item Name <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Type item name or code..."
                      value={itemName}
                      onChange={(e) => handleItemSearch(e.target.value)}
                      onClick={loadFirstItemPage}
                      autoComplete="off"
                      disabled={!itemType}
                    />

                    {/* Item Dropdown */}
                    {showItemDropdown && (
                      <div
                        className="border rounded mt-1 bg-white position-absolute w-100"
                        style={{ maxHeight: "220px", zIndex: 1000, overflowY: "auto" }}
                        onScroll={(e) => {
                          if (e.target.scrollHeight - e.target.scrollTop === e.target.clientHeight) {
                            loadMoreItems();
                          }
                        }}
                      >
                        {itemDropdown.length > 0 ? (
                          <>
                            {itemDropdown.map((item) => (
                              <div
                                key={item.itemId}
                                className="p-2 cursor-pointer hover-bg-light"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  handleItemSelect(item);
                                }}
                                style={{ cursor: 'pointer', borderBottom: '1px solid #f0f0f0' }}
                              >
                                <div className="fw-bold">{item.nomenclature}</div>
                                <small className="text-muted">PVMS: {item.pvmsNo}</small>
                              </div>
                            ))}

                            {!itemLastPage && (
                              <div className="text-center p-2 text-primary small">
                                Scroll to load more...
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="p-2 text-muted text-center">No items found</div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-bold">Batch No <span className="text-danger">*</span></label>
                    <div className="position-relative" ref={batchDropdownRef}>
                      {/* Custom Batch Dropdown */}
                      <div
                        className="d-flex align-items-center justify-content-between customDropdown"
                        style={{
                          cursor: (!selectedItem || isBatchLoading) ? "not-allowed" : "pointer",
                          opacity: (!selectedItem || isBatchLoading) ? 0.65 : 1,                          
                        }}
                        onClick={() => {
                          if (!selectedItem || isBatchLoading || batchOptions.length === 0) return;
                          setBatchDropdownOpen(!batchDropdownOpen);
                        }}
                      >
                        <span className="text-truncate" style={{ flex: 1 }}>
                          {batchNo ? (
                            <>
                              <div style={{ fontWeight: "500" }}>
                                {batchNo}
                              </div>
                              {(() => {
                                const selectedBatch = batchOptions.find(b => b.batchName === batchNo);
                                if (selectedBatch) {
                                  return (
                                    <div style={{ fontSize: "0.8em", color: "#6c757d" }}>
                                      MFG: {formatDate(selectedBatch.dom)} | EXP: {formatDate(selectedBatch.doe)}
                                    </div>
                                  );
                                }
                                return null;
                              })()}
                            </>
                          ) : (
                            <span className="text-muted">
                              {isBatchLoading ? "Loading batches..." :
                                !selectedItem ? "Select item first" :
                                  batchOptions.length === 0 ? "No batches available" :
                                    "--Select Batch--"}
                            </span>
                          )}
                        </span>
                        <span style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)" }}>
                          <i className="fa fa-chevron-down" />
                        </span>
                      </div>

                      {/* Batch Dropdown Options */}
                      {batchDropdownOpen && (
                        <div
                          style={{
                            position: "absolute",
                            top: "100%",
                            left: 0,
                            right: 0,
                            zIndex: 1000,
                            backgroundColor: "#fff",
                            border: "1px solid #ced4da",
                            borderRadius: "0.25rem",
                            maxHeight: "220px",
                            overflowY: "auto",
                            marginTop: "2px",
                            boxShadow: "0 0.5rem 1rem rgba(0,0,0,0.15)",
                          }}
                        >
                          {batchOptions.length > 0 ? (
                            batchOptions.map((batch, index) => (
                              <div
                                key={index}
                                className="dropdown-item"
                                style={{
                                  padding: "0.375rem 0.75rem",
                                  cursor: "pointer",
                                  borderBottom: index < batchOptions.length - 1 ? "1px solid #f0f0f0" : "none",
                                  backgroundColor: batch.batchName === batchNo ? "#e9ecef" : "transparent",
                                }}
                                onClick={() => handleBatchSelect(batch)}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f8f9fa"}
                                onMouseLeave={(e) => {
                                  if (batch.batchName !== batchNo) {
                                    e.currentTarget.style.backgroundColor = "transparent";
                                  }
                                }}
                              >
                                <div style={{ fontWeight: "500" }}>{batch.batchName}</div>
                                <div style={{ fontSize: "0.8em", color: "#6c757d" }}>
                                  MFG: {formatDate(batch.dom)} | EXP: {formatDate(batch.doe)}
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-2 text-muted text-center">No batches available</div>
                          )}
                        </div>
                      )}

                      {/* Loading spinner inside the field */}
                      {isBatchLoading && (
                        <div className="position-absolute end-0 top-50 translate-middle-y me-3" style={{ zIndex: 5 }}>
                          <div className="spinner-border spinner-border-sm text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {selectedItem && batchOptions.length === 0 && !isBatchLoading && (
                      <small className="text-muted">No batches available for this item</small>
                    )}
                  </div>
                  <div className="col-md-3 d-flex align-items-end gap-2">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleReset}
                      disabled={searchLoading || isSearching}
                    >Reset</button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={handleSearch}
                      disabled={searchLoading || isSearching || !isSearchEnabled()}
                    >
                      {isSearching ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Searching...
                        </>
                      ) : (
                        <>
                          <i className="fa  me-2"></i>
                          Search
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="row">
                  <div className="col-12 d-flex justify-content-between">
                    <div className="">

                    </div>

                    <div className="d-flex gap-2">

                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={handleViewReport}
                        disabled={searchLoading || isSearching || isViewLoading || !isSearchEnabled()}
                      >
                        {isViewLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <i className="fa fa-eye me-2"></i>
                            View / Download
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="btn btn-warning btn-sm"
                        onClick={handlePrintReport}
                        disabled={searchLoading || isSearching || isPrintLoading || !isSearchEnabled()}
                      >
                        {isPrintLoading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Printing...
                          </>
                        ) : (
                          <>
                            <i className="fa fa-print me-2"></i>
                            Print
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Loading Indicator - Removed LoadingScreen and added condition to show report only when not searching */}
                {!searchLoading && !isSearching && showReport && (
                  <div className="row mt-4">
                    <div className="col-12">
                      <div className="card">
                        <div className="card-header d-flex justify-content-between align-items-center">
                          <h5 className="card-title mb-0">
                            Store Stock Ledger Report
                            {selectedItem && (
                              <small className="text-muted ms-2">
                                - {selectedItem.nomenclature}
                                {batchNo && ` (Batch: ${batchNo})`}
                              </small>
                            )}
                          </h5>
                        </div>
                        <div className="card-body">
                          <div className="table-responsive">
                            <table className="table table-bordered table-hover">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Transaction Type</th>
                                  <th style={{ width: "120px" }}>Reference No</th>
                                  <th style={{ width: "80px" }}>Transaction Reason / Source</th>
                                  <th style={{ width: "50px" }}>Qty Before</th>
                                  <th>Qty In</th>
                                  <th>Qty Out</th>
                                  <th style={{ width: "50px" }}>Qty After</th>
                                  <th>Remarks</th>
                                </tr>
                              </thead>
                              <tbody>
                                {reportData.length > 0 ? (
                                  reportData.map((row) => (
                                    <tr key={row.id}>
                                      <td>{row.date}</td>
                                      <td>{row.transactionType}</td>
                                      <td>{row.referenceNo}</td>
                                      <td>{row.transactionReason}</td>
                                      <td className="text-end">{row.qtyBefore}</td>
                                      <td className="text-end">{row.qtyIn}</td>
                                      <td className="text-end">{row.qtyOut}</td>
                                      <td className="text-end">{row.qtyAfter}</td>
                                      <td>{row.remarks}</td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan="9" className="text-center py-4">
                                      No Stock Ledger Records Found
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>

                          {/* Pagination */}
                          {reportData.length > 0 && totalPages > 0 && (
                            <Pagination
                              totalItems={totalElements}
                              itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
                              currentPage={currentPage + 1}
                              onPageChange={handlePageChange}
                              totalPages={totalPages}
                            />
                          )}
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
      <style>
        {`
          .customDropdown {
            font-size:14px;
            padding: 0.375rem 2rem 0.375rem 0.75rem;
            background-color: #fff;
            border: 1px solid #ced4da;
            border-radius: 0.25rem;
            min-height: calc(1.5em + 2px + 0.75rem);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            user-select: none;
            height: 38px; 
          }
        `}
      </style>
    </>
  );
};

export default StoreStockLedgerReport;