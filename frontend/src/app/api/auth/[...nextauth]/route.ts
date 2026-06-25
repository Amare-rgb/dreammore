import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            throw new Error("Email and password are required");
          }

          console.log("Attempting login for:", credentials.email);

          // ✅ FIX: Use hardcoded URL for testing, or ensure API_URL has /api
          // Option 1: Hardcode for testing
          const apiUrl = "http://localhost:4000/api/auth/login";
          
          // Option 2: Use environment variable with fallback
          // const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/auth/login`;
          
          console.log("Calling backend:", apiUrl);

          const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          const data = await response.json();

          if (!response.ok) {
            console.error("Login failed:", data);
            throw new Error(data.error || "Invalid credentials");
          }

          if (!data.user) {
            throw new Error("No user data returned");
          }

          console.log("Login successful for:", data.user.email);

          return {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            studentId: data.user.studentId,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.studentId = user.studentId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.studentId = token.studentId as string;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET || "your-secret-key",
  debug: true,
});

export { handler as GET, handler as POST };