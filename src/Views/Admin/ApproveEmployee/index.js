import { useState, useEffect } from "react";
import Popup from "../../../Components/popup";
import {
  MAS_DEPARTMENT,
  GET_EMPLOYEE_BY_STATUS,
  APPROVE_EMPLOYEE,
} from "../../../config/apiConfig";
import { getRequest, putRequest } from "../../../service/apiService";
import LoadingScreen from "../../../Components/Loading/index";
import Pagination, {
  DEFAULT_ITEMS_PER_PAGE,
} from "../../../Components/Pagination";
import ConfirmationPopup from "../../../Components/ConfirmationPopup";

const Approveemployee = () => {
  const [departmentData, setDepartmentData] = useState([]);
  const [employeeData, setEmployeeData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [popupMessage, setPopupMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [pageInput, setPageInput] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [loading, setLoading] = useState(false);

  const [selectedDepartments, setSelectedDepartments] = useState({});
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    employeeId: null,
    departmentId: null,
  });

  const fetchDepartmentData = async () => {
    setLoading(true);
    try {
      const data = await getRequest(`${MAS_DEPARTMENT}/getAll/1`);
      if (data.status === 200 && Array.isArray(data.response)) {
        setDepartmentData(data.response);
      } else {
        setDepartmentData([]);
      }
    } catch (error) {
      console.error("Error fetching Department data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeData = async () => {
    setLoading(true);
    try {
      const data = await getRequest(`${GET_EMPLOYEE_BY_STATUS}/P`);
      if (data.status === 200 && Array.isArray(data.response)) {

        const cleanedEmployees = data.response.map((emp) => ({
          ...emp,
          department: emp.department?.id
            ? {
                id: emp.department.id,
                departmentName: emp.department.departmentName,
              }
            : null,
        }));

        setEmployeeData(cleanedEmployees);

        const initialDeptSelections = {};
        cleanedEmployees.forEach((emp) => {
          if (emp.department?.id) {
            initialDeptSelections[emp.id] = emp.department.id;
          }
        });

        setSelectedDepartments(initialDeptSelections);
      } else {
        setEmployeeData([]);
      }
    } catch (error) {
      console.error("Error fetching Employee data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeeData();
    fetchDepartmentData();
  }, []);

  const handleDepartmentChange = (employeeId, departmentId) => {
    setSelectedDepartments({
      ...selectedDepartments,
      [employeeId]: departmentId,
    });
  };

  const openConfirmDialog = (employeeId, departmentId) => {
    setConfirmDialog({
      isOpen: true,
      employeeId,
      departmentId,
    });
  };

  const handleConfirm = async (confirmed) => {
    setConfirmDialog({
      isOpen: false,
      employeeId: null,
      departmentId: null,
    });

    if (confirmed) {
      await approveEmployee(
        confirmDialog.employeeId,
        confirmDialog.departmentId,
      );
    }
  };

  const approveEmployee = async (employeeId, departmentId) => {
    setLoading(true);

    try {
      const response = await putRequest(
        `${APPROVE_EMPLOYEE}/${employeeId}/${departmentId}`,
      );

      if (response.status === 200) {
        setLoading(false);
        showPopup("Employee approved successfully", "success", () => {
          fetchEmployeeData();
        });
      } else {
        setLoading(false);
        showPopup(
          "Failed to approve employee: " +
            (response.message || "Unknown error"),
          "error",
        );
      }
    } catch (error) {
      console.error("Error approving employee:", error);
      setLoading(false);
      showPopup(
        "Error approving employee: " + (error.message || "Unknown error"),
        "error",
      );
    }
  };
  const filteredEmployees = employeeData.filter((employee) =>
    `${employee.firstName} ${employee.middleName} ${employee.lastName} ${employee.mobileNo}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase()),
  );

  const indexOfLast = currentPage * DEFAULT_ITEMS_PER_PAGE;
  const indexOfFirst = indexOfLast - DEFAULT_ITEMS_PER_PAGE;
  const currentItems = filteredEmployees.slice(indexOfFirst, indexOfLast);

  const showPopup = (message, type = "info", onCloseCallback = null) => {
    setPopupMessage({
      message,
      type,
      onClose: () => {
        setPopupMessage(null);
        if (onCloseCallback) {
          onCloseCallback();
        }
      },
    });
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const getDepartmentName = (deptId) => {
    const dept = departmentData.find((d) => d.id === deptId);
    return dept ? dept.departmentName : "";
  };

  return (
    <div className="content-wrapper">
      {loading && <LoadingScreen />}
      {popupMessage && (
        <Popup
          message={popupMessage.message}
          type={popupMessage.type}
          onClose={popupMessage.onClose}
        />
      )}

      <div className="card form-card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4 className="card-title p-1 mb-0 ps-0">Pending for Approval</h4>
          <form className="d-inline-block searchform me-4" role="search">
            <div className="input-group searchinput">
              <input
                type="search"
                className="form-control"
                placeholder="Search Employees"
                value={searchQuery}
                onChange={handleSearch}
              />
              <span className="input-group-text">
                <i className="fa fa-search"></i>
              </span>
            </div>
          </form>
        </div>

        <div className="card-body">
          <div className="table-responsive packagelist">
            <table className="table table-bordered table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Employee Name</th>
                  <th className="text-center">Mobile No.</th>
                  <th>Department</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((employee) => (
                  <tr key={employee.employeeId}>
                    <td>
                      {employee.firstName} {employee.middleName}{" "}
                      {employee.lastName}
                    </td>
                    <td className="text-center">{employee.mobileNo}</td>
                    <td>
                      <select
                        className="form-select form-select-sm" style={{height:"31px"}}
                        value={selectedDepartments[employee.employeeId] || ""}
                        onChange={(e) =>
                          handleDepartmentChange(
                            employee.employeeId,
                            e.target.value,
                          )
                        }
                        required
                      >
                        <option value="" disabled>
                          Select Department
                        </option>
                        {departmentData.map((dept) => (
                          <option key={dept.id} value={dept.id}>
                            {dept.departmentName}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="text-center">
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        disabled={!selectedDepartments[employee.employeeId]}
                        onClick={() =>
                          openConfirmDialog(
                            employee.employeeId,
                            selectedDepartments[employee.employeeId],
                          )
                        }
                      >
                        <i className="mdi mdi-check"></i> Approve
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredEmployees.length === 0 && (
              <div className="text-center py-4">No employees found</div>
            )}

            <Pagination
              totalItems={filteredEmployees.length}
              itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          </div>

<ConfirmationPopup
  show={confirmDialog.isOpen}
  type="danger"
  message={
    <>
      Are you sure you want to approve{" "}
      <strong>
        {
          employeeData.find(
            (emp) => emp.employeeId === confirmDialog.employeeId
          )?.firstName
        }{" "}
        {
          employeeData.find(
            (emp) => emp.employeeId === confirmDialog.employeeId
          )?.lastName
        }
      </strong>{" "}
      with department{" "}
      <strong>
        {getDepartmentName(confirmDialog.departmentId)}
      </strong>
      ?
    </>
  }
  confirmText="Confirm"
  cancelText="Cancel"
  onConfirm={() => handleConfirm(true)}
  onCancel={() => handleConfirm(false)}
/>
        </div>
      </div>
    </div>
  );
};

export default Approveemployee;
