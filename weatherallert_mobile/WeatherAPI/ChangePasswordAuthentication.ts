export interface ChangePasswordResult {
    ok: boolean;
    status: number;
    info: string;
    flag: boolean;
}

export async function ChangePasswordAuthentication(currentPassword: string, newPassword: string): Promise<ChangePasswordResult> {
    const BASE_URL = "http://192.168.0.100:8080/auth/changePassword";
    const response = await fetch(BASE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword })
    });
    const info = await response.text();
    if (response.ok) {
        return {
            ok: true,
            status: response.status,
            info: info || "Zmieniono Hasło",
            flag: true
        };
    } else {
        return {
            ok: false,
            status: response.status,
            info: info || "Nie udało się zmienić hasła",
            flag: false
        };
    }
}