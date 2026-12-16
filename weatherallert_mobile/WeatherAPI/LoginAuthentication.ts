
export interface LoginResult{
    ok: boolean;
    status: number;
    info: string;
    flag: boolean;
    login: string;
    role: string[];
}
export async function LoginAuthentication(login: string ,password: string): Promise<LoginResult>{
    const BASE_URL="http://192.168.0.100:8080/auth/login";
    const response=await fetch(BASE_URL,{
        method: "POST",
        headers: { "Content-Type": "application/json"},
        credentials: "include",
        body: JSON.stringify({login,password})
    });
    const info= await response.text();
    if(response.ok){
        let login=JSON.parse(info).login;
        let role: string[]=JSON.parse(info).roles;
        return {
            ok: true,
            status: response.status,
            info: "Zalogowano",
            flag: true,
            login: login,
            role: role
      };
    }else{
        return {
            ok: false,
            status: response.status,
            info: "Niepoprawny login lub hasło",
            flag: false,
            login: "",
            role: []
        };
    }

}