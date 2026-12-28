import { useEffect, useState } from "react";
import { getRequest } from "../../../../service/apiService";
import { SURGERY_DRUG } from "../../../../config/apiConfig";
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const DrugsViewTab = ({ otBookingId, selectedSurgery }) => {
    const bookingId = otBookingId ?? selectedSurgery?.otBookingId ?? selectedSurgery?.id;
    const [drugs, setDrugs] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let isMounted = true;
        if (!bookingId) {
            setDrugs([]);
            return () => {
                isMounted = false;
            };
        }

        const fetchDrugs = async () => {
            setLoading(true);
            try {
                const res = await getRequest(`${SURGERY_DRUG}?otBookingId=${bookingId}`);
                const list = Array.isArray(res?.response)
                    ? res.response
                    : Array.isArray(res?.response?.content)
                      ? res.response.content
                      : [];
                if (isMounted) {
                    setDrugs(list);
                }
            } catch (error) {
                if (error?.status !== 404) {
                    console.error("Error fetching surgery drugs history:", error);
                }
                if (isMounted) {
                    setDrugs([]);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchDrugs();
        return () => {
            isMounted = false;
        };
    }, [bookingId]);

    return (
        <>
            <div className="">
                <div className="subTitle">
                    <h4>Drugs Used During Surgery</h4>
                </div>
                <div className="table-responsive">
                    <table className="table table-bordered table-sm align-middle">
                        <thead className="table-light">
                            <tr>
                                <th className="text-center" style={{ width: "60px" }}>#</th>
                                <th>Drug Name</th>
                                <th className="text-center" style={{ width: "100px" }}>Quantity</th>
                                <th style={{ width: "160px" }}>Batch No.</th>
                                <th style={{ width: "180px" }}>Recorded Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-3 text-muted">
                                        <span
                                            className="spinner-border spinner-border-sm me-2"
                                            role="status"
                                            aria-hidden="true"
                                        ></span>
                                        Loading drugs...
                                    </td>
                                </tr>
                            ) : drugs.length > 0 ? (
                                drugs.map((drug, idx) => (
                                    <tr key={drug.otSurgeryDrugId ?? `${drug.itemId}-${idx}`}>
                                        <td className="text-center">{idx + 1}</td>
                                        <td className="fw-semibold">{drug.itemName || "-"}</td>
                                        <td className="text-center">{drug.quantity ?? "-"}</td>
                                        <td>{drug.batchNo || "-"}</td>
                                        <td>
                                            {drug.lastChgDate
                                                ? formatDateTimeForDisplay(drug.lastChgDate, "-")
                                                : "-"}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="text-center py-3 text-muted">
                                        No drugs recorded for this surgery.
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

export default DrugsViewTab;