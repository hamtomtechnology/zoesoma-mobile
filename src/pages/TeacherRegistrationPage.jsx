import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, GraduationCap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const levels = ["Early childhood", "Primary", "Secondary", "Advanced level", "Tertiary", "Professional and vocational"];
const methods = ["Physical lessons", "Online lessons", "Individual lessons", "Group lessons"];
const highestQualifications = ["Certificate", "Diploma", "Bachelor's degree", "Postgraduate diploma", "Master's degree", "Doctorate"];
const teachingQualifications = ["Diploma in Education", "Bachelor of Education", "Postgraduate Diploma in Education", "Montessori qualification", "TEFL / TESOL", "Vocational teaching qualification"];
const curricula = ["ZIMSEC", "Cambridge", "NECTA", "National curriculum", "IB (International Baccalaureate)", "TVET / vocational curriculum"];
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const listValue = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);

export default function TeacherRegistrationPage() {
  const navigate = useNavigate();
  const registerTeacher = useAuthStore((state) => state.registerTeacher);
  const loading = useAuthStore((state) => state.loading);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    full_name: "", gender: "", phone: "", email: "", password: "", password_confirmation: "",
    highest_qualification: "", teaching_qualifications: "", years_experience: "0", current_occupation: "",
    institution: "", biography: "", subjects: "", educational_levels: "", teaching_methods: "", curricula: "", languages: "English",
    country: "", province_region: "", district: "", city_town: "", suburb: "", service_areas: "",
    preferred_hours: "", available_days: "",
  });
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const toggleChoice = (name, value) => {
    const current = listValue(values[name] || "");
    update(name, current.includes(value) ? current.filter((item) => item !== value).join(", ") : [...current, value].join(", "));
  };
  const selectMultiple = (name, event) => {
    update(name, Array.from(event.target.selectedOptions, (option) => option.value).join(", "));
  };
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    const payload = new FormData();
    const arrayFields = ["subjects", "educational_levels", "curricula", "languages", "service_areas", "teaching_methods", "available_days"];
    Object.entries(values).forEach(([key, value]) => {
      if (!arrayFields.includes(key)) payload.append(key, value);
    });
    arrayFields.forEach((key) => listValue(values[key] || "").forEach((item) => payload.append(`${key}[]`, item)));
    payload.append("terms_agreed", "1");
    try {
      await registerTeacher(payload);
      navigate("/teacher-dashboard", { replace: true });
    } catch (submissionError) {
      setError(submissionError.message);
    }
  };
  return (
    <main className="teacher-registration-page">
      <section className="teacher-registration-card">
        <div className="teacher-registration-heading">
          <button className="teacher-registration-back" onClick={() => navigate("/role-select")} aria-label="Back to roles"><ArrowLeft size={20} /></button>
          <span className="teacher-registration-icon"><GraduationCap size={23} /></span>
          <p className="eyebrow">TEACHER PORTAL</p>
          <h1>Build your teaching profile</h1>
          <p>Create your independent Zoe Soma teacher account and connect with students looking for extra lessons.</p>
          <span className="teacher-registration-note"><Check size={15} /> Immediate access · No approval or SMS OTP</span>
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <form className="teacher-registration-form" onSubmit={submit}>
          <fieldset><legend>Personal information</legend>
            <label>Full name<input required value={values.full_name} onChange={(e) => update("full_name", e.target.value)} /></label>
            <div className="teacher-form-grid"><label>Gender<select required value={values.gender} onChange={(e) => update("gender", e.target.value)}><option value="">Select gender</option><option>Female</option><option>Male</option></select></label><label>Phone number<input required type="tel" value={values.phone} onChange={(e) => update("phone", e.target.value)} /></label></div>
            <label>Email address<input required type="email" value={values.email} onChange={(e) => update("email", e.target.value)} /></label>
          </fieldset>
          <fieldset><legend>Professional information</legend>
            <div className="teacher-form-grid"><label>Highest qualification<select required value={values.highest_qualification} onChange={(e) => update("highest_qualification", e.target.value)}><option value="">Select qualification</option>{highestQualifications.map((qualification) => <option key={qualification}>{qualification}</option>)}</select></label><label>Years of experience<input type="number" min="0" max="80" value={values.years_experience} onChange={(e) => update("years_experience", e.target.value)} /></label></div>
            <label>Teaching qualification<select value={values.teaching_qualifications} onChange={(e) => update("teaching_qualifications", e.target.value)}><option value="">Select teaching qualification</option>{teachingQualifications.map((qualification) => <option key={qualification}>{qualification}</option>)}</select></label>
            <div className="teacher-form-grid"><label>Current occupation<input value={values.current_occupation} onChange={(e) => update("current_occupation", e.target.value)} /></label><label>Institution<input value={values.institution} onChange={(e) => update("institution", e.target.value)} /></label></div>
            <label>Professional biography<textarea rows="3" value={values.biography} onChange={(e) => update("biography", e.target.value)} /></label>
          </fieldset>
          <fieldset><legend>Teaching information</legend>
            <label>Subjects <input required value={values.subjects} onChange={(e) => update("subjects", e.target.value)} placeholder="Mathematics, Biology" /><small>Separate subjects with commas.</small></label>
            <label>Educational levels</label><div className="teacher-choice-grid">{levels.map((level) => <button type="button" key={level} className={listValue(values.educational_levels).includes(level) ? "is-selected" : ""} onClick={() => toggleChoice("educational_levels", level)}>{level}</button>)}</div>
            <label>Curricula<select multiple value={listValue(values.curricula)} onChange={(e) => selectMultiple("curricula", e)}>{curricula.map((curriculum) => <option key={curriculum}>{curriculum}</option>)}</select><small>Choose one or more curricula.</small></label>
            <label>Languages<input value={values.languages} onChange={(e) => update("languages", e.target.value)} /></label>
            <label>Teaching methods</label><div className="teacher-choice-grid">{methods.map((method) => <button type="button" key={method} className={listValue(values.teaching_methods).includes(method) ? "is-selected" : ""} onClick={() => toggleChoice("teaching_methods", method)}>{method}</button>)}</div>
          </fieldset>
          <fieldset><legend>Location and availability</legend>
            <div className="teacher-form-grid"><label>Country<input required value={values.country} onChange={(e) => update("country", e.target.value)} /></label><label>City or town<input required value={values.city_town} onChange={(e) => update("city_town", e.target.value)} /></label></div>
            <div className="teacher-form-grid"><label>Province / region<input value={values.province_region} onChange={(e) => update("province_region", e.target.value)} /></label><label>District<input value={values.district} onChange={(e) => update("district", e.target.value)} /></label></div>
            <div className="teacher-form-grid"><label>Suburb or area<input value={values.suburb} onChange={(e) => update("suburb", e.target.value)} /></label><label>Service areas<input value={values.service_areas} onChange={(e) => update("service_areas", e.target.value)} placeholder="Areas, not a precise address" /></label></div>
            {/* Legacy free-text availability field replaced by the controlled day selector.
            <div className="teacher-form-grid"><label>Available days<input value={values.available_days} onChange={(e) => update("available_days", e.target.value)} placeholder="Weekends, Mondays" /></label><label>Preferred hours<input value={values.preferred_hours} onChange={(e) => update("preferred_hours", e.target.value)} placeholder="14:00–18:00" /></label></div>
            */}
            <div className="teacher-form-grid"><label>Available days<select multiple value={listValue(values.available_days)} onChange={(e) => selectMultiple("available_days", e)}>{days.map((day) => <option key={day}>{day}</option>)}</select><small>Choose all days you are available.</small></label><label>Preferred hours<input value={values.preferred_hours} onChange={(e) => update("preferred_hours", e.target.value)} placeholder="14:00-18:00" /></label></div>
          </fieldset>
          <fieldset><legend>Secure your account</legend><div className="teacher-form-grid"><label>Password<input required minLength="8" type="password" value={values.password} onChange={(e) => update("password", e.target.value)} /></label><label>Confirm password<input required minLength="8" type="password" value={values.password_confirmation} onChange={(e) => update("password_confirmation", e.target.value)} /></label></div></fieldset>
          <button className="primary-button" disabled={loading}>{loading ? "Creating account…" : <>Create teacher account <ArrowRight size={18} /></>}</button>
          <button type="button" className="auth-secondary-link" onClick={() => navigate("/login", { state: { role: "teacher", roleLabel: "Teacher" } })}>Already registered? Sign in</button>
        </form>
      </section>
    </main>
  );
}
