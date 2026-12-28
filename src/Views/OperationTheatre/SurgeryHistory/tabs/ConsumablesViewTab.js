
import { useEffect, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import { SURGERY_CONSUMABLE } from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const ConsumablesViewTab = ({ otBookingId, selectedSurgery }) => {
    const bookingId = otBookingId ?? selectedSurgery?.otBookingId ?? selectedSurgery?.id;
    const [consumables, setConsumables] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let isMounted = true;
        if (!bookingId) {
            setConsumables([]);
            return () => {
                isMounted = false;
            };
        }

        const fetchConsumables = async () => {
            setLoading(true);
            try {
                const res = await getRequest(`${SURGERY_CONSUMABLE}?otBookingId=${bookingId}`);
                const list = Array.isArray(res?.response)
                    ? res.response
                    : Array.isArray(res?.response?.content)
                      ? res.response.content
                      : [];
                if (isMounted) {
                    setConsumables(list);
                }
            } catch (error) {
                if (error?.status !== 404) {
                    console.error("Error fetching surgery consumables history:", error);
                }
                if (isMounted) {
                    setConsumables([]);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchConsumables();
        return () => {
            isMounted = false;
        };
    }, [bookingId]);

    return (
        <>
            <div className="">
                <div className="subTitle">
                    <h4>Consumables Used During Surgery</h4>
                </div>
                <div className="table-responsive">
                    <table className="table table-bordered table-sm align-middle">
                        <thead className="table-light">
                            <tr>
                                <th className="text-center" style={{ width: "60px" }}>#</th>
                                <th>Item Name</th>
                                <th className="text-center" style={{ width: "120px" }}>Planned Qty</th>
                                <th className="text-center" style={{ width: "110px" }}>Used Qty</th>
                                <th style={{ width: "170px" }}>Batch No.</th>
                                <th style={{ width: "180px" }}>Recorded Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-3 text-muted">
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                            role="status"
                                            aria-hidden="true"
                                        ></span>
                                        Loading consumables...
                                    </td>
                                </tr>
                            ) : consumables.length > 0 ? (
                                consumables.map((item, idx) => (
                                    <tr key={item.otSurgeryConsumableId ?? `${item.itemId}-${idx}`}>
                                        <td className="text-center">{idx + 1}</td>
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
                                        No consumables recorded for this surgery.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

export default ConsumablesViewTab;