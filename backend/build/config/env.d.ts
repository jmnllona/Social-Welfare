import "dotenv/config";
declare const config: {
    PORT: number;
    CLIENT_ORIGIN: string;
    JWT_SECRET: string;
    NODE_ENV: "development" | "test" | "production";
};
export default config;
//# sourceMappingURL=env.d.ts.map