package com.grampanchayat.cms.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration hooks reserved for future platform extensions:
 * Kannada i18n, SMS/Email alerts, GPS mapping, and advanced analytics.
 */
@Component
@ConfigurationProperties(prefix = "app.future")
public class FutureScopeProperties {
    private String defaultLocale = "en";
    private boolean kannadaI18nEnabled = false;
    private boolean smsAlertsEnabled = false;
    private boolean emailAlertsEnabled = false;
    private boolean gpsMappingEnabled = false;
    private boolean advancedAnalyticsEnabled = false;

    public String getDefaultLocale() { return defaultLocale; }
    public void setDefaultLocale(String defaultLocale) { this.defaultLocale = defaultLocale; }
    public boolean isKannadaI18nEnabled() { return kannadaI18nEnabled; }
    public void setKannadaI18nEnabled(boolean kannadaI18nEnabled) { this.kannadaI18nEnabled = kannadaI18nEnabled; }
    public boolean isSmsAlertsEnabled() { return smsAlertsEnabled; }
    public void setSmsAlertsEnabled(boolean smsAlertsEnabled) { this.smsAlertsEnabled = smsAlertsEnabled; }
    public boolean isEmailAlertsEnabled() { return emailAlertsEnabled; }
    public void setEmailAlertsEnabled(boolean emailAlertsEnabled) { this.emailAlertsEnabled = emailAlertsEnabled; }
    public boolean isGpsMappingEnabled() { return gpsMappingEnabled; }
    public void setGpsMappingEnabled(boolean gpsMappingEnabled) { this.gpsMappingEnabled = gpsMappingEnabled; }
    public boolean isAdvancedAnalyticsEnabled() { return advancedAnalyticsEnabled; }
    public void setAdvancedAnalyticsEnabled(boolean advancedAnalyticsEnabled) { this.advancedAnalyticsEnabled = advancedAnalyticsEnabled; }
}
