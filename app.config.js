/**
 * يقرأ app.json كما هو. عند بناء نسخة الويب لموقع Lovable نمرّر WEB_BASE_URL=/app
 * حتى تعمل الملفات من مسار /app. بدونه لا يتغير شيء (iOS والتطوير المحلي).
 */
module.exports = ({ config }) =>
  process.env.WEB_BASE_URL
    ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE_URL } }
    : config;
