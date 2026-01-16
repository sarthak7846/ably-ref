// src/utils/jwt.ts
export function getUserIdFromToken(token: string): string | null {
  try {
    // JWT tokens have 3 parts separated by dots: header.payload.signature
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }

    // Decode the payload (second part)
    const payload = JSON.parse(atob(parts[1]));

    // Extract user ID from 'sub' field (standard JWT claim for subject/user ID)
    return payload.sub || null;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
}

export function getRoleFromToken(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null;
    }
    const payload = JSON.parse(atob(parts[1]));
    return payload.role || null;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
}
