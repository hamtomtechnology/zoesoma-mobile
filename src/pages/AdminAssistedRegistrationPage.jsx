import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, RefreshCw, Search, UserPlus } from "lucide-react";
import { getData, postData } from "../services/api";

const countryOptions = [
  "Zimbabwe",
  "Tanzania",
  "Zambia",
  "South Africa",
  "Botswana",
  "Malawi",
  "Mozambique",
  "Kenya",
  "Uganda",
  "Rwanda",
  "Nigeria",
  "Ghana",
  "United Kingdom",
  "United States",
  "Other foreign country",
];
const paymentMethods = [
  "Direct Bank Transfer",
  "Standing Order",
  "EcoCash",
  "Salary Service Bureau (SSB) Deduction",
  "Cash",
];
const today = () => new Date().toISOString().slice(0, 10);
const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "ZS";

function Input({
  label,
  name,
  value,
  onChange,
  required = true,
  type = "text",
  options,
  wide = false,
  placeholder,
}) {
  return (
    <label
      className={
        wide
          ? "assisted-mobile-field assisted-mobile-field--wide"
          : "assisted-mobile-field"
      }
    >
      <span>{label}</span>
      {options ? (
        <select
          name={name}
          required={required}
          value={value || ""}
          onChange={onChange}
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => (
            <option value={option} key={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          required={required}
          type={type}
          step={type === "number" ? "any" : undefined}
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}
function Consent() {
  return (
    <div className="assisted-mobile-consent">
      <label>
        <input type="checkbox" checked readOnly /> Applicant consent and
        registration declaration confirmed
      </label>
    </div>
  );
}
function SponsorCard({ sponsor, onChange }) {
  return sponsor ? (
    <section className="assisted-mobile-sponsor">
      <span className="avatar avatar--large">{initials(sponsor.name)}</span>
      <div>
        <p className="eyebrow">SELECTED NETWORK SPONSOR</p>
        <strong>
          {sponsor.name} · {sponsor.member_code}
        </strong>
        <small>{sponsor.rank || "Entry Level"} · Active network member</small>
      </div>
      <button className="secondary-button" type="button" onClick={onChange}>
        Change
      </button>
    </section>
  ) : null;
}

export default function AdminAssistedRegistrationPage() {
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState("");
  const [sponsor, setSponsor] = useState(null);
  const [type, setType] = useState(null);
  const [clientType, setClientType] = useState("");
  const [form, setForm] = useState({
    signed_at: today(),
    country: "",
    gender: "",
    client_type: "",
    ty30_currency: "USD",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const loadMembers = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getData(
        "/admin/members?status=active&per_page=1000",
      );
      setMembers(
        Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result)
            ? result
            : [],
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadMembers();
  }, []);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return !needle
      ? members
      : members.filter((member) =>
          [
            member.name,
            member.full_name,
            member.member_code,
            member.email,
            member.phone,
            member.primary_phone,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(needle),
          ),
        );
  }, [members, query]);
  const update = (name) => (event) =>
    setForm((current) => ({ ...current, [name]: event.target.value }));
  const reset = () => {
    setSponsor(null);
    setType(null);
    setClientType("");
    setForm({
      signed_at: today(),
      country: "",
      gender: "",
      client_type: "",
      ty30_currency: "USD",
    });
    setSuccess("");
    setError("");
  };
  const chooseClientType = (value) => {
    setType("client");
    setClientType(value);
    setForm((current) => ({ ...current, client_type: value }));
  };
  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    const payload = {
      ...form,
      sponsor_member_id: sponsor.id,
      data_processing_consent: true,
      declaration_agreed: true,
      terms_agreed: true,
    };
    if (type === "member") delete payload.terms_agreed;
    try {
      await postData(
        `/admin/assisted-registrations/${type === "member" ? "members" : "clients"}`,
        payload,
      );
      setSuccess(
        "Registration submitted successfully. Pending administrative approval.",
      );
      window.dispatchEvent(new Event("pending-approvals-changed"));
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-stack assisted-mobile-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">MANAGING DIRECTOR WORKSPACE</p>
          <h1>Assisted registration</h1>
          <p>
            Register a member, client, or student on behalf of an active network
            member. The selected member remains the sponsor.
          </p>
        </div>
        <button
          className="icon-button icon-button--outlined"
          onClick={loadMembers}
          aria-label="Refresh members"
        >
          <RefreshCw size={18} />
        </button>
      </header>
      {error && <div className="notice notice--error">{error}</div>}
      {success && (
        <div className="notice notice--info">
          <Check size={17} /> <span>{success}</span>
        </div>
      )}
      {!sponsor && (
        <section className="assisted-mobile-panel">
          <div className="assisted-mobile-panel__heading">
            <div>
              <p className="eyebrow">STEP 1 · SELECT SPONSOR</p>
              <h2>Select the sponsoring member</h2>
              <p>
                Choose from all active approved network members. Search by name,
                Member ID, email or phone number.
              </p>
            </div>
            <UserPlus size={30} />
          </div>
          <label className="assisted-mobile-search">
            <Search size={19} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search member name or Member ID"
            />
          </label>
          {loading ? (
            <p className="assisted-mobile-empty">Loading active members...</p>
          ) : filtered.length === 0 ? (
            <p className="assisted-mobile-empty">
              No active members match your search.
            </p>
          ) : (
            <div className="assisted-mobile-member-list">
              {filtered.map((member) => (
                <button
                  type="button"
                  className="assisted-mobile-member"
                  key={member.id}
                  onClick={() => setSponsor(member)}
                >
                  <span className="avatar">
                    {initials(member.name || member.full_name)}
                  </span>
                  <span>
                    <strong>{member.name || member.full_name}</strong>
                    <small>
                      {member.member_code} ·{" "}
                      {member.email || member.phone || "Contact not recorded"}
                    </small>
                  </span>
                  <em>{member.rank || "Entry Level"}</em>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
      {sponsor && !type && (
        <section className="assisted-mobile-panel">
          <SponsorCard sponsor={sponsor} onChange={reset} />
          <p className="eyebrow">STEP 2 · CHOOSE REGISTRATION TYPE</p>
          <h2>What would you like to register?</h2>
          <div className="assisted-mobile-type-grid">
            <button type="button" onClick={() => setType("member")}>
              <UserPlus size={23} />
              <strong>Register member</strong>
              <small>
                Submit a pending member application under {sponsor.name}.
              </small>
            </button>
            <button type="button" onClick={() => chooseClientType("non_civil")}>
              <UserPlus size={23} />
              <strong>Register client</strong>
              <small>
                Submit a pending client registration under {sponsor.name}.
              </small>
            </button>
            <button type="button" onClick={() => chooseClientType("student")}>
              <UserPlus size={23} />
              <strong>Register student</strong>
              <small>
                Submit a pending student registration using the Client Portal
                workflow.
              </small>
            </button>
          </div>
        </section>
      )}
      {sponsor && type && !success && (
        <section className="assisted-mobile-panel">
          <SponsorCard
            sponsor={sponsor}
            onChange={() => {
              setType(null);
              setClientType("");
            }}
          />
          <div className="assisted-mobile-step-heading">
            <button
              type="button"
              className="back-link"
              onClick={() => setType(null)}
            >
              <ArrowLeft size={17} /> Change registration type
            </button>
            <p className="eyebrow">STEP 3 · REGISTRATION DETAILS</p>
            <h2>
              {type === "member"
                ? "Register a member"
                : clientType === "student"
                  ? "Register a student"
                  : "Register a client"}
            </h2>
            <p>
              The request will remain pending until the Managing Director
              approves it.
            </p>
          </div>
          {type === "client" && (
            <div className="assisted-mobile-choice">
              <span>Client category</span>
              <button
                type="button"
                className={clientType === "civil" ? "is-selected" : ""}
                onClick={() => {
                  setClientType("civil");
                  setForm((current) => ({ ...current, client_type: "civil" }));
                }}
              >
                Civil servant
              </button>
              <button
                type="button"
                className={clientType === "non_civil" ? "is-selected" : ""}
                onClick={() => {
                  setClientType("non_civil");
                  setForm((current) => ({
                    ...current,
                    client_type: "non_civil",
                  }));
                }}
              >
                Non-civil servant
              </button>
              <button
                type="button"
                className={clientType === "student" ? "is-selected" : ""}
                onClick={() => {
                  setClientType("student");
                  setForm((current) => ({
                    ...current,
                    client_type: "student",
                  }));
                }}
              >
                Student
              </button>
            </div>
          )}
          {type === "member" ? (
            <MemberForm
              form={form}
              update={update}
              submit={submit}
              submitting={submitting}
            />
          ) : (
            <ClientForm
              form={form}
              update={update}
              clientType={clientType}
              submit={submit}
              submitting={submitting}
            />
          )}
        </section>
      )}
      {success && (
        <section className="assisted-mobile-panel assisted-mobile-success">
          <span className="assisted-mobile-success__icon">
            <Check size={28} />
          </span>
          <p className="eyebrow">PENDING REVIEW</p>
          <h2>Registration submitted successfully</h2>
          <p>{success}</p>
          <button className="primary-button" onClick={reset}>
            Register another
          </button>
        </section>
      )}
    </div>
  );
}

function MemberForm({ form, update, submit, submitting }) {
  return (
    <form className="assisted-mobile-form" onSubmit={submit}>
      <div className="assisted-mobile-fields">
        <Input
          label="Full name"
          name="full_name"
          value={form.full_name}
          onChange={update("full_name")}
          wide
        />
        <Input
          label="Gender"
          name="gender"
          value={form.gender}
          onChange={update("gender")}
          options={["Female", "Male", "Prefer not to say"]}
        />
        <Input
          label="National ID number"
          name="national_id"
          value={form.national_id}
          onChange={update("national_id")}
        />
        <Input
          label="Email address"
          name="email"
          type="email"
          value={form.email}
          onChange={update("email")}
        />
        <Input
          label="Country"
          name="country"
          value={form.country}
          onChange={update("country")}
          options={countryOptions}
          required={false}
        />
        <Input
          label="Primary phone"
          name="primary_phone"
          value={form.primary_phone}
          onChange={update("primary_phone")}
        />
        <Input
          label="Account number"
          name="account_number"
          value={form.account_number}
          onChange={update("account_number")}
        />
        <Input
          label="Bank name"
          name="bank_name"
          value={form.bank_name}
          onChange={update("bank_name")}
        />
        <Input
          label="Bank branch name"
          name="bank_branch_name"
          value={form.bank_branch_name}
          onChange={update("bank_branch_name")}
        />
        <Input
          label="Subscription fee (USD)"
          name="subscription_fee"
          type="number"
          value={form.subscription_fee}
          onChange={update("subscription_fee")}
          placeholder="15.30"
        />
        <Input
          label="District / province"
          name="district_province"
          value={form.district_province}
          onChange={update("district_province")}
          wide
        />
      </div>
      <Consent />
      <button className="primary-button" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit member application"}
      </button>
    </form>
  );
}

function ClientForm({ form, update, clientType, submit, submitting }) {
  const civil = clientType === "civil";
  const student = clientType === "student";
  return (
    <form className="assisted-mobile-form" onSubmit={submit}>
      <div className="assisted-mobile-fields">
        <Input
          label={student ? "Student full name" : "Full name"}
          name="full_name"
          value={form.full_name}
          onChange={update("full_name")}
          wide
        />
        <Input
          label="Gender"
          name="gender"
          value={form.gender}
          onChange={update("gender")}
          options={["Female", "Male", "Prefer not to say"]}
        />
        <Input
          label="National ID / birth certificate number"
          name="national_id"
          value={form.national_id}
          onChange={update("national_id")}
        />
        <Input
          label="Email address"
          name="email"
          type="email"
          value={form.email}
          onChange={update("email")}
        />
        <Input
          label="Country"
          name="country"
          value={form.country}
          onChange={update("country")}
          options={countryOptions}
          required={false}
        />
        <Input
          label="Primary phone"
          name="primary_phone"
          value={form.primary_phone}
          onChange={update("primary_phone")}
        />
        <Input
          label="Account number"
          name="account_number"
          value={form.account_number}
          onChange={update("account_number")}
          required={false}
        />
        <Input
          label="Bank name"
          name="bank_name"
          value={form.bank_name}
          onChange={update("bank_name")}
        />
        <Input
          label="Bank branch name"
          name="bank_branch_name"
          value={form.bank_branch_name}
          onChange={update("bank_branch_name")}
        />
        <Input
          label="Occupation / position"
          name="occupation"
          value={form.occupation}
          onChange={update("occupation")}
        />
        <Input
          label="Institution / school"
          name="institution"
          value={form.institution}
          onChange={update("institution")}
        />
        <Input
          label="Location"
          name="location"
          value={form.location}
          onChange={update("location")}
          wide
        />
        {student && (
          <>
            <Input
              label="Date of birth"
              name="date_of_birth"
              type="date"
              value={form.date_of_birth}
              onChange={update("date_of_birth")}
            />
            <Input
              label="Current class / level"
              name="student_level"
              value={form.student_level}
              onChange={update("student_level")}
            />
            <Input
              label="Academic year"
              name="academic_year"
              value={form.academic_year}
              onChange={update("academic_year")}
              placeholder="2026 / 2027"
            />
            <Input
              label="Annual tuition fee"
              name="annual_tuition_fee"
              type="number"
              value={form.annual_tuition_fee}
              onChange={update("annual_tuition_fee")}
            />
            <Input
              label="Tuition currency"
              name="tuition_currency"
              value={form.tuition_currency}
              onChange={update("tuition_currency")}
              options={["USD", "ZiG", "ZAR", "BWP"]}
            />
            <Input
              label="School fee payment schedule"
              name="tuition_payment_schedule"
              value={form.tuition_payment_schedule}
              onChange={update("tuition_payment_schedule")}
              placeholder="Termly, monthly, or annual"
            />
          </>
        )}
        {!civil && !student && (
          <>
            <Input
              label="Service / membership package"
              name="service_package"
              value={form.service_package}
              onChange={update("service_package")}
            />
            <Input
              label="Monthly subscription fee (USD)"
              name="subscription_fee"
              type="number"
              value={form.subscription_fee}
              onChange={update("subscription_fee")}
            />
          </>
        )}
        {civil && (
          <>
            <Input
              label="Employee EC number"
              name="employee_ec_number"
              value={form.employee_ec_number}
              onChange={update("employee_ec_number")}
            />
            <Input
              label="EC check digit"
              name="employee_ec_check_digit"
              value={form.employee_ec_check_digit}
              onChange={update("employee_ec_check_digit")}
            />
            <Input
              label="Ministry / department"
              name="ministry_department"
              value={form.ministry_department}
              onChange={update("ministry_department")}
              wide
            />
            <Input
              label="TY30 transaction"
              name="ty30_transaction_type"
              value={form.ty30_transaction_type}
              onChange={update("ty30_transaction_type")}
              options={["new_deduction", "change_amount", "cease_deduction"]}
            />
            <Input
              label="TY30 payee name"
              name="ty30_payee_name"
              value={form.ty30_payee_name || "Zoe Soma Integrated Consultancy"}
              onChange={update("ty30_payee_name")}
            />
            <Input
              label="TY30 monthly amount"
              name="ty30_monthly_amount"
              type="number"
              value={form.ty30_monthly_amount}
              onChange={update("ty30_monthly_amount")}
            />
            <Input
              label="TY30 currency"
              name="ty30_currency"
              value={form.ty30_currency}
              onChange={update("ty30_currency")}
              options={["USD", "ZiG"]}
            />
            <Input
              label="Effective start date"
              name="ty30_effective_start_date"
              type="date"
              value={form.ty30_effective_start_date}
              onChange={update("ty30_effective_start_date")}
            />
          </>
        )}
      </div>
      {!civil && !student && (
        <section className="assisted-mobile-payment">
          <div>
            <p className="eyebrow">PREFERRED PAYMENT METHOD</p>
            <h3>How will the client pay?</h3>
            <p>Select one available payment method.</p>
          </div>
          <div className="assisted-mobile-payment-options">
            {paymentMethods.map((method) => (
              <label key={method}>
                <input
                  type="radio"
                  name="payment_method"
                  value={method}
                  checked={form.payment_method === method}
                  onChange={update("payment_method")}
                  required
                />
                <span>{method}</span>
              </label>
            ))}
          </div>
        </section>
      )}
      <div className="assisted-mobile-subheading">
        <p className="eyebrow">
          {student ? "PRIMARY SPONSOR AND ALTERNATE GUARDIAN" : "BENEFICIARY AND NEXT OF KIN"}
        </p>
      </div>
      <div className="assisted-mobile-fields">
        <Input
          label={student ? "Primary sponsor full name" : "Beneficiary full name"}
          name="beneficiary_full_name"
          value={form.beneficiary_full_name}
          onChange={update("beneficiary_full_name")}
          wide
        />
        <Input
          label={student ? "Primary sponsor relationship" : "Beneficiary relationship"}
          name="beneficiary_relationship"
          value={form.beneficiary_relationship}
          onChange={update("beneficiary_relationship")}
        />
        <Input
          label={student ? "Primary sponsor phone" : "Beneficiary phone"}
          name="beneficiary_phone"
          value={form.beneficiary_phone}
          onChange={update("beneficiary_phone")}
        />
        <Input
          label={student ? "Primary sponsor National ID" : "Beneficiary National ID"}
          name="beneficiary_national_id"
          value={form.beneficiary_national_id}
          onChange={update("beneficiary_national_id")}
        />
        <Input
          label={student ? "Alternate guardian full name" : "Next of kin full name"}
          name="next_of_kin_full_name"
          value={form.next_of_kin_full_name}
          onChange={update("next_of_kin_full_name")}
          wide
        />
        <Input
          label={student ? "Alternate guardian relationship" : "Next of kin relationship"}
          name="next_of_kin_relationship"
          value={form.next_of_kin_relationship}
          onChange={update("next_of_kin_relationship")}
        />
        <Input
          label={student ? "Alternate guardian phone" : "Next of kin phone"}
          name="next_of_kin_phone"
          value={form.next_of_kin_phone}
          onChange={update("next_of_kin_phone")}
        />
        <Input
          label={student ? "Alternate guardian National ID" : "Next of kin National ID"}
          name="next_of_kin_national_id"
          value={form.next_of_kin_national_id}
          onChange={update("next_of_kin_national_id")}
        />
      </div>
      <Consent />
      <button className="primary-button" disabled={submitting}>
        {submitting
          ? "Submitting..."
          : `Submit ${student ? "student" : "client"} registration`}
      </button>
    </form>
  );
}
