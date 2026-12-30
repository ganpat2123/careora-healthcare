
import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getAdminUsers,
  updateAdminUser,
} from "../../services/adminService.js";

const getCurrentUser = () => {
  try {
    const storedUser =
      localStorage.getItem("bundelkhand-user") ||
      sessionStorage.getItem("bundelkhand-user");

    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

export default function AdminSettingsPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [updatingUserId, setUpdatingUserId] = useState("");

  const currentUser = getCurrentUser();

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load user accounts."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const isCurrentUser = (user) =>
    currentUser?._id &&
    String(currentUser._id) === String(user._id);

  const handleToggleActive = async (user) => {
    if (updatingUserId) return;

    if (isCurrentUser(user)) {
      setToast({
        type: "error",
        message: "You cannot deactivate your own account.",
      });
      return;
    }

    const nextStatus = !user.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(user._id);

      await updateAdminUser(user._id, {
        isActive: nextStatus,
      });

      setUsers((previous) =>
        previous.map((item) =>
          item._id === user._id
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setToast({
        type: "success",
        message: `User ${
          nextStatus ? "activated" : "deactivated"
        } successfully.`,
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update account status.",
      });
    } finally {
      setUpdatingUserId("");
    }
  };

  // Doctor accounts are managed separately.
  const normalUsers = users.filter(
    (user) => user.role !== "doctor"
  );

  return (
    <AdminLayout title="Users & Access Settings">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h2 className="panel-card-title">
              Registered Users
            </h2>
            <p>Manage normal user accounts and account access.</p>
          </div>

          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            onClick={loadUsers}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="panel-loading">
            Loading user accounts...
          </div>
        ) : error ? (
          <div className="panel-error" role="alert">
            {error}
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              style={{ marginLeft: "10px" }}
              onClick={loadUsers}
            >
              Retry
            </button>
          </div>
        ) : normalUsers.length === 0 ? (
          <div className="panel-empty">
            No registered users found.
          </div>
        ) : (
          <div className="panel-table-wrap">
            <table className="panel-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Account Status</th>
                </tr>
              </thead>

              <tbody>
                {normalUsers.map((user) => {
                  const ownAccount = isCurrentUser(user);
                  const updating = updatingUserId === user._id;

                  return (
                    <tr key={user._id}>
                      <td>
                        <strong>{user.name || "—"}</strong>
                        {ownAccount && (
                          <small style={{ color: "#64748b" }}>
                            {" "}(You)
                          </small>
                        )}
                      </td>

                      <td>{user.email || "—"}</td>

                      <td>
                        <strong>
                          {user.role === "admin" ? "Admin" : "User"}
                        </strong>
                      </td>

                      <td>
                        <button
                          type="button"
                          className={`panel-btn panel-btn-sm ${
                            user.isActive
                              ? "panel-btn-primary"
                              : "panel-btn-secondary"
                          }`}
                          disabled={ownAccount || Boolean(updatingUserId)}
                          onClick={() => handleToggleActive(user)}
                          title={
                            ownAccount
                              ? "You cannot deactivate your own account"
                              : ""
                          }
                        >
                          {updating
                            ? "Updating..."
                            : user.isActive
                              ? "Active"
                              : "Inactive"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </AdminLayout>
  );
}
