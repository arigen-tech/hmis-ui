import React from "react";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../../Components/Pagination";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const ConsumablesTab = ({
  activeConsumableDropdownRowId,
  consumableErrors,
  consumableInputRefs,
  consumableRows,
  handleAddConsumableRow,
  handleConsumableInputChange,
  handleConsumableInputFocus,
  handleConsumableRowChange,
  handleRemoveConsumableRow,
  handleSaveTab,
  handleSavedConsumablesPageChange,
  isSelectedPatientExecutionCompleted,
  isSelectedPatientPacPending,
  loadingSavedConsumables,
  openConsumableTemplateModal,
  savedConsumablesList,
  savedConsumablesPage,
  savedConsumablesTotalItems,
  savingTab,
  setConsumableErrors,
  setConsumableRows,
  setShowConsumableDropdown,
}) => (
  <>
    <div className="card mb-4">
      <div className="subTitle mb-0">
        <h4>Medical Consumables Used</h4>
        <div>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm me-2"
            onClick={openConsumableTemplateModal}
          >
            <i className="fa fa-folder-open me-1"></i> Consumable Templates
          </button>
          <button className="btn btn-success btn-sm" onClick={handleAddConsumableRow}>
            <i className="fa fa-plus me-1"></i> Add Consumable
          </button>
        </div>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-bordered table-sm align-middle">
            <thead className="table-light">
              <tr>
                <th>Item</th>
                <th style={{ width: "90px" }}>Planned</th>
                <th style={{ width: "90px" }}>Used</th>
                <th style={{ width: "110px" }}>Unit</th>
                <th style={{ width: "180px" }}>Batch</th>
                <th style={{ width: "50px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {consumableRows.map((row) => {
                const isNoBatchAvailable =
                  Boolean(row.itemId) &&
                  !row.loadingBatches &&
                  (!row.availableBatches || row.availableBatches.length === 0);

                return (
                  <tr key={row.id}>
                    <td>
                      <input
                        type="text"
                        ref={(el) => (consumableInputRefs.current[row.id] = el)}
                        className={`form-control form-control-sm ${isNoBatchAvailable ? "border-danger" : ""}`}
                        style={
                          isNoBatchAvailable
                            ? {
                              borderColor: "#dc3545",
                              boxShadow: "0 0 0 0.15rem rgba(220, 53, 69, 0.25)",
                            }
                            : undefined
                        }
                        value={row.item}
                        onChange={(e) => handleConsumableInputChange(row.id, e.target.value)}
                        onFocus={() => handleConsumableInputFocus(row.id, row.item)}
                        onBlur={() => {
                          setTimeout(() => {
                            if (activeConsumableDropdownRowId === row.id) {
                              setShowConsumableDropdown(false);
                            }
                          }, 250);
                        }}
                        placeholder="Type consumable name to search..."
                        autoComplete="off"
                      />
                      {isNoBatchAvailable && (
                        <small className="text-danger d-block mt-1" style={{ fontSize: "11px" }}>
                          Stock not available (No batch)
                        </small>
                      )}
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={row.planned}
                        readOnly
                        style={{ backgroundColor: "#e9ecef" }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className={`form-control form-control-sm ${consumableErrors?.[`used_${row.id}`] ? "is-invalid" : ""}`}
                        value={row.used}
                        onChange={(e) => {
                          handleConsumableRowChange(row.id, "used", e.target.value);
                          if (consumableErrors?.[`used_${row.id}`]) {
                            setConsumableErrors((prev) => ({ ...prev, [`used_${row.id}`]: "" }));
                          }
                        }}
                      />
                      {consumableErrors?.[`used_${row.id}`] && (
                        <div className="invalid-feedback d-block" style={{ fontSize: "11px" }}>
                          {consumableErrors[`used_${row.id}`]}
                        </div>
                      )}
                    </td>
                    <td>
                      <input
                        type="text"
                        className="form-control form-control-sm bg-light"
                        value={row.unit || ""}
                        readOnly
                        title="Unit is set automatically from selected item and cannot be updated"
                        style={{ backgroundColor: "#e9ecef" }}
                        placeholder="Unit"
                      />
                    </td>
                    <td>
                      {row.loadingBatches ? (
                        <div className="d-flex align-items-center text-muted py-1" style={{ fontSize: "11px" }}>
                          <span className="spinner-border spinner-border-sm me-1 text-primary" role="status" aria-hidden="true"></span>
                          Loading batches...
                        </div>
                      ) : !row.itemId ? (
                        <select className="form-select form-select-sm" disabled>
                          <option value="">Select item first</option>
                        </select>
                      ) : row.availableBatches && row.availableBatches.length > 0 ? (
                        <div>
                          <select
                            className="form-select form-select-sm"
                            value={row.batchNo}
                            onChange={(e) => {
                              const val = e.target.value;
                              const bObj = row.availableBatches.find((b) => b.batchName === val);
                              setConsumableRows((prev) =>
                                prev.map((r) =>
                                  r.id === row.id
                                    ? {
                                      ...r,
                                      batchNo: val,
                                      stockId: bObj?.stockId || null,
                                      availableStock:
                                        bObj?.availableStock ?? bObj?.batchStock ?? null,
                                    }
                                    : r
                                )
                              );
                            }}
                          >
                            <option value="">Select Batch</option>
                            {row.availableBatches.map((b) => (
                              <option key={b.stockId || b.batchName} value={b.batchName}>
                                {b.batchName} (Stock: {b.availableStock ?? b.batchStock ?? 0}
                                {b.doe ? `, Exp: ${b.doe}` : ""})
                              </option>
                            ))}
                          </select>
                          {row.availableStock !== undefined && row.availableStock !== null && (
                            <small className="text-muted d-block mt-1" style={{ fontSize: "10px" }}>
                              Avail Stock: {row.availableStock}
                            </small>
                          )}
                        </div>
                      ) : (
                        <select
                          className="form-select form-select-sm border-danger text-danger"
                          style={{ borderColor: "#dc3545", color: "#dc3545" }}
                          disabled
                        >
                          <option value="">No Batch Available</option>
                        </select>
                      )}
                    </td>
                    <td className="text-center">
                      <button className="btn btn-outline-danger btnDel" title="Delete" onClick={() => handleRemoveConsumableRow(row.id)}
                        disabled={consumableRows.length === 1}><i className="icofont-trash"></i></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => handleSaveTab("Consumables used")}
            disabled={Boolean(savingTab) || isSelectedPatientPacPending || isSelectedPatientExecutionCompleted}
            title={
              isSelectedPatientPacPending
                ? "PAC Clearance is pending. Cannot save data."
                : isSelectedPatientExecutionCompleted
                  ? "Surgery execution is already submitted/completed."
                  : ""
            }
          >
            {savingTab === "consumables" ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Saving Consumables...
              </>
            ) : (
              <>
                <i className="fa fa-save me-1"></i> Save Consumables
              </>
            )}
          </button>
        </div>
      </div>
    </div>


    <div className="card">
      <div className="subTitle mb-0">
        <h4>
          Saved Medical Consumables List
          {savedConsumablesTotalItems > 0 && (
            <span className="badge bg-secondary ms-2">{savedConsumablesTotalItems}</span>
          )}
        </h4>
        {loadingSavedConsumables && (
          <small className="text-muted">
            <span
              className="spinner-border spinner-border-sm me-1 text-primary"
              role="status"
              aria-hidden="true"
            ></span>
            Loading...
          </small>
        )}
      </div>

      <div className="card-body">
        <div className="table-responsive">
          <table className="table table-bordered table-hover table-sm align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: "60px" }} className="text-center">#</th>
                <th>Item Name</th>
                <th style={{ width: "120px" }} className="text-center">Planned Qty</th>
                <th style={{ width: "110px" }} className="text-center">Used Qty</th>
                <th style={{ width: "170px" }}>Batch No.</th>
                <th style={{ width: "180px" }}>Recorded Date</th>
              </tr>
            </thead>
            <tbody>
              {loadingSavedConsumables ? (
                <tr>
                  <td colSpan="6" className="text-center py-3 text-muted">
                    Loading saved consumables...
                  </td>
                </tr>
              ) : savedConsumablesList && savedConsumablesList.length > 0 ? (
                savedConsumablesList.map((item, idx) => (
                  <tr key={item.otSurgeryConsumableId || `${item.itemId}-${idx}`}>
                    <td className="text-center">
                      {(savedConsumablesPage - 1) * DEFAULT_ITEMS_PER_PAGE + idx + 1}
                    </td>
                    <td className="fw-semibold">{item.itemName || "-"}</td>
                    <td className="text-center">{item.plannedQuantity ?? "-"}</td>
                    <td className="text-center">{item.quantity ?? "-"}</td>
                    <td>{item.batchNo || "-"}</td>
                    <td>
                      {item.lastChgDate
                        ? formatDateTimeForDisplay(item.lastChgDate, "-")
                        : "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-3 text-muted">
                    No consumables recorded for this surgery yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={savedConsumablesTotalItems}
          itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
          currentPage={savedConsumablesPage}
          onPageChange={handleSavedConsumablesPageChange}
        />
      </div>

    </div>
  </>
);

export default ConsumablesTab;
