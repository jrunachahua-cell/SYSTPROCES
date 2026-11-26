import api from "./api";

const AuthService = {

    async login(usuario, password) {

        const form = new URLSearchParams();

        form.append("username", usuario);
        form.append("password", password);

        const response = await api.post(

            "/auth/login",

            form,

            {

                headers: {

                    "Content-Type":
                        "application/x-www-form-urlencoded"

                }

            }

        );

        return response.data;

    }

}

export default AuthService;