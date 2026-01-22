export const config = {
  maxConcurrency: Bun.env.MAX_CONCURRENT_REQUESTS,
  outputDir: "./output",
  scriptTaskDir: "./scriptTasks",
  csvPath: "./results.csv",
  dbPath: Bun.env.DB_PATH || "testxxx.db",
  apiBase: Bun.env.SAP_DM_BASE_URL,
  ppd_link: Bun.env.LINK_TO_PPD,
  tenantId: Bun.env.SAP_DM_TENANT_ID,
  headers: {
    Cookie: `JSESSIONID=${Bun.env.JSESSION}`,
  },
  reports: {
    outputPath: "./report.xlsx"
  }
};
