import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { getAssetsByEmpId } from "../../redux/actions/assetAction";
import { getEmployeeDocuments, getEmployeeDocumentFileBlob } from "../../redux/actions/employeeActions";

const EMPLOYEE_DOC_FIELDS = [
  { key: "photoUrl", label: "Passport Size Photo", isImage: true },
  { key: "qualificationMarksheetUrl", label: "Highest Qualification Marksheet" },
  { key: "aadharUrl", label: "Aadhar Card" },
  { key: "panUrl", label: "PAN Card" },
  { key: "offerRelievingLetterUrl", label: "Offer & Relieving Letter" },
  { key: "passportUrl", label: "Passport" },
  { key: "passbookUrl", label: "Bank Passbook" },
  { key: "formA9Url", label: "Form A9" },
];

const parseDocFileTarget = (docPath, fallbackEmpId) => {
  if (!docPath) return null;
  const cleanPath = docPath.split("?")[0];
  const parts = cleanPath.split("/").filter(Boolean);
  const filename = parts[parts.length - 1];
  const empId = parts.length >= 2 ? parts[parts.length - 2] : fallbackEmpId;
  if (!empId || !filename) return null;
  return { empId, filename };
};

function EmployeeInfoPopup({
  employee,
  approve,
  reject,
  onClose,
  onToggleEditLock,
}) {
  const dispatch = useDispatch();
  const formData = employee || {};

  const formatAadhar = (val) => {
    const digits = String(val || "").replace(/\D/g, "");
    if (!digits) return "N/A";
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  };

  /* Assets are not merged into the employee record server-side, so they are
     fetched separately and shown as their own section. */
  const [assets, setAssets] = useState([]);
  const [documents, setDocuments] = useState({});
  const [docsLoading, setDocsLoading] = useState(false);
  const [docPreviewUrls, setDocPreviewUrls] = useState({});
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewLoadingKey, setPreviewLoadingKey] = useState(null);
  const createdUrlsRef = useRef([]);

  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      createdUrlsRef.current = [];
    };
  }, []);

  const fetchDocObjectUrl = async (docKey, docPath) => {
    if (docPreviewUrls[docKey]) return docPreviewUrls[docKey];
    const target = parseDocFileTarget(docPath, formData.empId);
    if (!target) return null;
    const blob = await getEmployeeDocumentFileBlob(target.empId, target.filename);
    const objectUrl = URL.createObjectURL(blob);
    createdUrlsRef.current.push(objectUrl);
    setDocPreviewUrls((prev) => ({ ...prev, [docKey]: objectUrl }));
    return objectUrl;
  };

  useEffect(() => {
    const fetchAssetsAndDocs = async () => {
      if (!formData.empId) return;

      setDocsLoading(true);
      try {
        const [assetRes, docRes] = await Promise.all([
          dispatch(getAssetsByEmpId(formData.empId)),
          dispatch(getEmployeeDocuments(formData.empId)),
        ]);

        if (assetRes?.code === 200) {
          setAssets(assetRes.data || []);
        }
        if (docRes?.code === 200) {
          const docsData = docRes.data || {};
          setDocuments(docsData);
          if (docsData.photoUrl) {
            fetchDocObjectUrl("photoUrl", docsData.photoUrl).catch((err) => {
              console.error("Failed to load employee photo:", err);
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch employee assets/documents:", err);
      } finally {
        setDocsLoading(false);
      }
    };

    fetchAssetsAndDocs();
  }, [dispatch, formData.empId]);

  const handleOpenPreview = async (doc, docPath) => {
    setPreviewLoadingKey(doc.key);
    try {
      const objectUrl = await fetchDocObjectUrl(doc.key, docPath);
      if (objectUrl) {
        const isImage = Boolean(doc.isImage || /\.(jpe?g|png|webp)$/i.test(docPath));
        setPreviewDoc({
          label: doc.label,
          url: objectUrl,
          isImage,
          filename: parseDocFileTarget(docPath, formData.empId)?.filename || doc.label,
        });
      }
    } catch (err) {
      console.error("Failed to load document preview:", err);
      alert("Unable to load document preview. Please try again.");
    } finally {
      setPreviewLoadingKey(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-GB");
  };

  const InfoCard = ({ label, value }) => (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
      <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">
        {label}
      </p>
      <p className="font-medium text-slate-800 break-words">
        {value || "N/A"}
      </p>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-500 p-4 text-white">
          <div className="flex flex-col md:flex-row items-center gap-4">

            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <i className="fas fa-user text-3xl"></i>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">
                {formData.firstName} {formData.lastName}
              </h2>

              <p className="text-sm text-blue-100 mt-1">
                Employee ID : {formData.empId}
              </p>

              <div className="flex flex-wrap gap-2 mt-2">
                <span className="bg-white/20 px-2.5 py-1 rounded-full text-xs">
                  {formData.designation}
                </span>

                <span className="bg-white/20 px-2.5 py-1 rounded-full text-xs">
                  {formData.workMode}
                </span>

                <span className="bg-white/20 px-2.5 py-1 rounded-full text-xs">
                  {formData.totalExp} Years Experience
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">

          {/* Personal Information */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoCard
                label="Full Name"
                value={`${formData.firstName} ${formData.lastName}`}
              />

              <InfoCard
                label="Father's Name"
                value={formData.fathersName}
              />

              <InfoCard
                label="Gender"
                value={formData.gender}
              />

              <InfoCard
                label="Date of Birth"
                value={formatDate(formData.dob)}
              />

              <InfoCard
                label="Marital Status"
                value={formData.maritalStatus}
              />

              <InfoCard
                label="Spouse Name"
                value={formData.spouseName}
              />

              <InfoCard
                label="Current City"
                value={formData.city || formData.currentCity}
              />

            </div>
          </div>

          {/* Address Information */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Address Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              <InfoCard label="Country" value={formData.country} />
              <InfoCard label="State" value={formData.state} />
              <InfoCard label="City" value={formData.city || formData.currentCity} />
              <InfoCard label="PIN Code" value={formData.pincode} />
              <div className="md:col-span-2 xl:col-span-4">
                <InfoCard label="Full Address" value={formData.fullAddress} />
              </div>
            </div>
          </div>

          {/* Employment Information */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Employment Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoCard
                label="Employee ID"
                value={formData.empId}
              />

              <InfoCard
                label="Current Employee ID"
                value={formData.currentEmpId}
              />

              <InfoCard
                label="Date Of Joining"
                value={formatDate(formData.dateOfJoining)}
              />

              <InfoCard
                label="Designation"
                value={formData.designation}
              />

              <InfoCard
                label="Employment Type"
                value={formData.employmentType}
              />

              <InfoCard
                label="Work Mode"
                value={formData.workMode}
              />

              <InfoCard
                label="Status"
                value={formData.status}
              />

            </div>
          </div>

          {/* Contact Information */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Contact Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoCard
                label="Email"
                value={formData.email}
              />

              <InfoCard
                label="Mobile Number"
                value={formData.mobileNo}
              />

              <InfoCard
                label="Emergency Contact"
                value={formData.emergencyContactNo}
              />

              <InfoCard
                label="Emergency Contact Person"
                value={formData.emergencyContactPersonName}
              />

            </div>
          </div>

          {/* Education */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Education & Experience
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoCard
                label="Highest Qualification"
                value={formData.highestQualification}
              />

              <InfoCard
                label="Additional Courses"
                value={formData.additionalCourses}
              />

              <InfoCard
                label="Total Experience"
                value={`${formData.totalExp} Years`}
              />

            </div>

            <div className="mt-4">
              <InfoCard
                label="Skills"
                value={
                  formData.skills?.length
                    ? formData.skills
                        .map(
                          (item) =>
                            `${item.skill} (${item.experience} Year)`
                        )
                        .join(", ")
                    : "N/A"
                }
              />
            </div>
          </div>

          {/* Identity */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Identity Documents
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoCard
                label="PAN Number"
                value={formData.panNo}
              />

              <InfoCard
                label="Aadhar Number"
                value={formatAadhar(formData.aadharNo)}
              />

              <InfoCard
                label="Passport Number"
                value={formData.passportNo}
              />

              <InfoCard
                label="Name As Per Aadhar"
                value={formData.nameAsPerAadhar}
              />

            </div>
          </div>

          {/* Bank */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Bank Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoCard
                label="Bank Account Number"
                value={formData.bankAccountNo}
              />

              <InfoCard
                label="IFSC Code"
                value={formData.ifscCode}
              />

              <InfoCard
                label="PF Member"
                value={formData.pfMember}
              />

              <InfoCard
                label="UAN Number"
                value={formData.uanNo}
              />

            </div>
          </div>

          {/* Laptop */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Laptop Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

              <InfoCard
                label="Laptop Type"
                value={formData.laptopType}
              />

              <InfoCard
                label="Official Laptop In Use"
                value={formData.havingOfficialInUse}
              />

              <InfoCard
                label="Official Laptop Serial No."
                value={formData.officialLaptopSrNo}
              />

              <InfoCard
                label="RAM"
                value={`${formData.ram} GB`}
              />

              <InfoCard
                label="Storage Type"
                value={formData.storageType}
              />

              <InfoCard
                label="Storage Space"
                value={`${formData.storageSpace} GB`}
              />

              <InfoCard
                label="Official Upgrades"
                value={formData.officialUpgrades}
              />

              <InfoCard
                label="Additional Configurations"
                value={formData.additionalConfigurations}
              />

            </div>
          </div>

          {/* Assigned Assets */}
          <div className="mb-4">
            <div className="flex justify-between items-center border-b pb-2 mb-2.5">
              <h3 className="text-base font-semibold">
                Assigned Assets ({assets.length})
              </h3>

              {formData.empId && (
                <Link
                  to={`/dashboard/asset/employee?empId=${encodeURIComponent(formData.empId)}`}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Manage assets
                  <i className="fas fa-arrow-right ml-2"></i>
                </Link>
              )}
            </div>

            {assets.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {assets.map((asset) => (
                  <div
                    key={asset._id}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-3"
                  >
                    <p className="text-xs uppercase tracking-wide text-slate-500 mb-1">
                      {asset.category}
                    </p>

                    <p className="font-medium text-slate-800 break-words">
                      {asset.brand} {asset.modelName}
                    </p>

                    <p className="text-sm text-slate-500 mt-1">
                      {asset.assetId}
                    </p>

                    <p className="text-sm text-slate-500">
                      Since {formatDate(asset.currentAssignee?.assignedDate)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500">
                No assets currently assigned.
              </p>
            )}
          </div>

          {/* Uploaded Documents */}
          <div className="mb-4">
            <h3 className="text-base font-semibold border-b pb-2 mb-2.5">
              Uploaded Documents
            </h3>

            {docsLoading ? (
              <p className="text-sm text-slate-500">Loading documents...</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {EMPLOYEE_DOC_FIELDS.map((doc) => {
                  const docPath = documents?.[doc.key];
                  const thumbUrl = docPreviewUrls[doc.key];
                  const isLoadingThis = previewLoadingKey === doc.key;

                  return (
                    <div
                      key={doc.key}
                      className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium text-slate-700">
                          {doc.label}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                            docPath
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {docPath ? "Uploaded" : "Not Uploaded"}
                        </span>
                      </div>

                      {docPath && doc.isImage && thumbUrl && (
                        <button
                          type="button"
                          onClick={() => handleOpenPreview(doc, docPath)}
                          className="w-full text-left"
                        >
                          <img
                            src={thumbUrl}
                            alt={doc.label}
                            className="w-full h-24 object-cover rounded border border-slate-200 hover:opacity-90 transition"
                          />
                        </button>
                      )}

                      {docPath ? (
                        <button
                          type="button"
                          onClick={() => handleOpenPreview(doc, docPath)}
                          disabled={isLoadingThis}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium transition disabled:opacity-60"
                        >
                          <i className={`fas ${isLoadingThis ? "fa-spinner fa-spin" : "fa-eye"}`}></i>
                          {isLoadingThis ? "Loading..." : "View Document"}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No file uploaded
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="border-t bg-white px-5 py-3">

          <div className="flex justify-between items-center gap-2 flex-wrap">

            {formData.status === "Approve" && onToggleEditLock ? (
              <button
                onClick={() => onToggleEditLock(!formData.isEditLocked)}
                className={`px-4 py-2 rounded-lg text-sm text-white ${
                  formData.isEditLocked
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-slate-600 hover:bg-slate-700"
                }`}
              >
                <i className={`fas ${formData.isEditLocked ? "fa-unlock" : "fa-lock"} mr-2`}></i>
                {formData.isEditLocked ? "Unlock Edit Access" : "Lock Edit Access"}
              </button>
            ) : (
              <div />
            )}

            <div className="flex justify-end gap-2 flex-wrap">

              <button
                onClick={() => approve(formData)}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
              >
                <i className="fas fa-check mr-2"></i>
                Approve
              </button>

              <button
                onClick={() => reject(formData)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
              >
                <i className="fas fa-times mr-2"></i>
                Reject
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-100"
              >
                Close
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* In-App Document Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-[10000] p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50">
              <h4 className="text-sm font-semibold text-slate-800">
                {previewDoc.label}
              </h4>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.url}
                  download={previewDoc.filename}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium"
                >
                  <i className="fas fa-download mr-1.5"></i>
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="px-3 py-1.5 border border-slate-300 rounded text-xs font-medium hover:bg-slate-100"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 bg-slate-100 flex items-center justify-center">
              {previewDoc.isImage ? (
                <img
                  src={previewDoc.url}
                  alt={previewDoc.label}
                  className="max-w-full max-h-[75vh] object-contain rounded shadow"
                />
              ) : (
                <iframe
                  title={previewDoc.label}
                  src={previewDoc.url}
                  className="w-full h-[75vh] bg-white rounded border"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeInfoPopup;