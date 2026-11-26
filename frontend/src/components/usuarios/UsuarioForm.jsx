// UsuarioForm.jsx
// Plantilla base completa lista para ampliar con FastAPI.
import rolService from "../../services/rolService";
import { useEffect, useState } from "react";
import consultaDocumentoService
  from "../../services/consultaDocumentoService";
import {
  FaUser, FaUserTag, FaIdCard, FaEnvelope,
  FaLock, FaEye, FaEyeSlash, FaChevronDown
} from "react-icons/fa";
import "../../styles/usuario/usuarioForm.css";
import MessageDialog from "../common/MessageDialog";
import usuarioService from "../../services/usuarioService";
function UsuarioForm({ usuario = null, onClose, onSuccess }) {
  const [consultandoDNI, setConsultandoDNI] = useState(false);
  const [roles, setRoles] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    usuario: "",
    nombres: "",
    apellidos: "",
    dni: "",
    correo: "",
    id_rol: "",
    password: "",
    confirmarPassword: ""
  });
  const cargarRoles = async () => {
    try {
      const data = await rolService.listar();
      setRoles(data);
    }
    catch (error) {
      console.error(error);
    }

  };
  useEffect(() => {

    cargarRoles();

    if (usuario) {

      setForm({

        usuario: usuario.usuario || "",

        nombres: usuario.nombres || "",

        apellidos: usuario.apellidos || "",

        dni: usuario.dni || "",

        correo: usuario.correo || "",

        id_rol: usuario.id_rol || "",

        password: "",

        confirmarPassword: ""

      });

    }

  }, [usuario]);
  // =====================================================
  // MANEJO DE CAMPOS DEL FORMULARIO
  // =====================================================

  const handleChange = (e) => {
    setForm((anterior) => ({
      ...anterior,
      [e.target.name]: e.target.value
    }));
  };

  // =====================================================
  // VALIDAR DNI: SOLO NÚMEROS Y MÁXIMO 8 DÍGITOS
  // =====================================================

  const handleDNIChange = (e) => {
    const dni = e.target.value
      .replace(/\D/g, "")
      .slice(0, 8);

    setForm((anterior) => ({
      ...anterior,
      dni
    }));
  };
  // =====================================================
  // CONSULTAR DNI
  // =====================================================

  const consultarDNIUsuario = async () => {
    const dni = String(form.dni ?? "")
      .replace(/\D/g, "");

    if (!/^\d{8}$/.test(dni)) {
      setMessage("Ingresa un DNI válido de 8 dígitos.");
      setShowMessage(true);
      return;
    }

    try {
      setConsultandoDNI(true);

      const datos =
        await consultaDocumentoService.consultarDNI(dni);

      if (datos?.success === false || datos?.error) {
        setMessage(
          datos?.message ||
          "No se encontraron datos para el DNI consultado."
        );
        setShowMessage(true);
        return;
      }

      const nombres = String(
        datos?.nombres ?? ""
      ).trim();

      const apellidos = String(
        datos?.apellidos ?? ""
      ).trim();

      if (!nombres || !apellidos) {
        setMessage(
          "La consulta no devolvió nombres y apellidos completos. Puedes ingresarlos manualmente."
        );
        setShowMessage(true);
        return;
      }

      setForm((anterior) => ({
        ...anterior,
        dni,
        nombres,
        apellidos
      }));

      setMessage(
        "Consulta exitosa. Revisa los nombres y apellidos antes de guardar."
      );
      setShowMessage(true);
    } catch (error) {
      console.error(
        "Error al consultar DNI:",
        error.response?.data || error.message
      );

      setMessage(
        error.response?.data?.detail ||
        error.message ||
        "No se pudo consultar el DNI. Puedes ingresar los datos manualmente."
      );

      setShowMessage(true);
    } finally {
      setConsultandoDNI(false);
    }
  };
  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      // =========================================
      // CREAR USUARIO
      // =========================================

      if (!usuario) {

        const datos = {

          usuario: form.usuario,

          nombres: form.nombres,

          apellidos: form.apellidos,

          dni: form.dni,

          correo: form.correo,

          id_rol: Number(form.id_rol),

          password: form.password

        };

        await usuarioService.crear(datos);

      }

      // =========================================
      // EDITAR USUARIO
      // =========================================

      else {

        const datos = {

          usuario: form.usuario,

          nombres: form.nombres,

          apellidos: form.apellidos,

          dni: form.dni,

          correo: form.correo,

          id_rol: Number(form.id_rol)

        };

        await usuarioService.actualizar(

          usuario.id_usuario,

          datos

        );

      }

      // =========================================
      // ÉXITO
      // =========================================

      if (onSuccess) {

        onSuccess();

      }

      onClose();

    }
    catch (error) {

      console.error(error);

      const mensaje =
        error.response?.data?.detail ||
        "Ocurrió un error al guardar.";

      setMessage(mensaje);

      setShowMessage(true);

    }

  };

  return (
    <form className="usuario-form" onSubmit={handleSubmit}>

      <div className="form-grid">

        {/* FILA 1: DNI Y CONSULTA */}
        <div className="col-5">
          <div className="document-search-row">
            <div className="floating-group document-search-input">
              <FaIdCard className="field-icon" />

              <input
                type="text"
                name="dni"
                value={form.dni}
                onChange={handleDNIChange}
                maxLength={8}
                inputMode="numeric"
                placeholder=" "
              />

              <label>DNI</label>
            </div>

            <button
              type="button"
              className="btn-save document-search-button"
              onClick={consultarDNIUsuario}
              disabled={consultandoDNI}
            >
              {consultandoDNI ? "Consultando..." : "Consultar"}
            </button>
          </div>
        </div>

        {/* FILA 2: NOMBRES Y APELLIDOS */}
        <div className="col-6">
          <div className="floating-group">
            <FaUser className="field-icon" />
            <input
              name="nombres"
              placeholder=" "
              value={form.nombres}
              onChange={handleChange}
            />
            <label>Nombres</label>
          </div>
        </div>

        <div className="col-6">
          <div className="floating-group">
            <FaUser className="field-icon" />
            <input
              name="apellidos"
              placeholder=" "
              value={form.apellidos}
              onChange={handleChange}
            />
            <label>Apellidos</label>
          </div>
        </div>
        {/* FILA 3: USUARIO */}
        <div className="col-6">
          <div className="floating-group">
            <FaUser className="field-icon" />
            <input
              name="usuario"
              placeholder=" "
              value={form.usuario}
              onChange={handleChange}
            />
            <label>Usuario</label>
          </div>
        </div>

        {/* FILA 4: TIPO DE ROL Y CORREO ELECTRÓNICO */}
        <div className="col-4">
          <div className="floating-group">
            <FaUserTag className="field-icon" />
            <select
              name="id_rol"
              value={form.id_rol}
              onChange={handleChange}
              required
            >
              <option value="" disabled hidden></option>
              {roles.map((rol) => (
                <option key={rol.id_rol} value={rol.id_rol}>
                  {rol.nombre}
                </option>
              ))}
            </select>
            <label>Tipo de Rol</label>
            <FaChevronDown className="select-arrow" />
          </div>
        </div>

        <div className="col-8">
          <div className="floating-group">
            <FaEnvelope className="field-icon" />
            <input
              type="email"
              name="correo"
              placeholder=" "
              value={form.correo}
              onChange={handleChange}
            />
            <label>Correo electrónico</label>
          </div>
        </div>

        {/* FILA 5: CLAVE, SOLO AL CREAR */}
        {!usuario && (
          <div className="col-6">
            <div className="floating-group">
              <FaLock className="field-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder=" "
                value={form.password}
                onChange={handleChange}
                required
              />

              <label>Crear clave</label>

              <button
                type="button"
                className="btn-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar clave" : "Mostrar clave"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>
        )}

      </div>

      <div className="form-buttons">
        <button type="button" className="btn-cancel" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn-save">{usuario ? "Actualizar" : "Guardar"}</button>
      </div>
      <MessageDialog
        open={showMessage}
        onClose={() => setShowMessage(false)}
        title="No se pudo guardar"
        message={message}
      />
    </form>
  );
}

export default UsuarioForm;
