CREATE SCHEMA IF NOT EXISTS qrtime;
SET search_path TO qrtime, extensions;

CREATE TABLE IF NOT EXISTS qrp_tenants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE,
    logo_url TEXT,
    favicon_url TEXT,
    theme_color VARCHAR(50) DEFAULT '#2563EB',
    portal_bg_image_url TEXT,
    portal_bg_color VARCHAR(50),
    modules JSONB DEFAULT '{}'::jsonb,
    billing_per_employee BOOLEAN DEFAULT false,
    price_per_employee NUMERIC(10, 2) DEFAULT 9.90,
    country_code VARCHAR(2) DEFAULT 'BE' NOT NULL,
    timezone VARCHAR(50) DEFAULT 'Europe/Brussels' NOT NULL,
    currency VARCHAR(3) DEFAULT 'EUR' NOT NULL,
    allow_employee_portal BOOLEAN DEFAULT true NOT NULL,
    allow_breaks BOOLEAN DEFAULT true NOT NULL,
    vat_number VARCHAR(100),
    is_vat_payer BOOLEAN DEFAULT false,
    vat_status VARCHAR(50),
    reg_com VARCHAR(100),
    billing_address TEXT,
    contact_name VARCHAR(255),
    contact_phone VARCHAR(100),
    contact_email VARCHAR(255),
    registration_notes TEXT,
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    subscription_seats INTEGER DEFAULT 0,
    subscription_status VARCHAR(50) DEFAULT 'ACTIVE',
    demo_expires_at TIMESTAMPTZ,
    is_online_registration BOOLEAN DEFAULT false,
    terms_accepted_at TIMESTAMPTZ,
    terms_accepted_ip VARCHAR(100),
    terms_accepted_by VARCHAR(255),
    terms_version VARCHAR(50),
    dpa_accepted_at TIMESTAMPTZ,
    dpa_version VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_sites (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    allowed_radius_meters INTEGER DEFAULT 100,
    qr_mode VARCHAR(20) DEFAULT 'DYNAMIC',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_locations (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    radius INTEGER DEFAULT 100,
    qr_mode VARCHAR(20) DEFAULT 'DYNAMIC',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_kiosks (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    location_id INTEGER REFERENCES qrp_locations(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    kiosk_pin VARCHAR(50),
    kiosk_show_photo BOOLEAN DEFAULT true,
    kiosk_orientation VARCHAR(30) DEFAULT 'horizontal',
    kiosk_timer_color VARCHAR(50),
    kiosk_bg_color VARCHAR(50),
    kiosk_logo_bg VARCHAR(50),
    kiosk_logo_size NUMERIC(5, 2) DEFAULT 1,
    kiosk_logo_position VARCHAR(30) DEFAULT 'top-left',
    kiosk_logo_x NUMERIC(6, 2) DEFAULT 5,
    kiosk_logo_y NUMERIC(6, 2) DEFAULT 5,
    kiosk_timer_bg_color VARCHAR(50),
    kiosk_title VARCHAR(255),
    kiosk_subtitle TEXT,
    kiosk_show_logo_bg BOOLEAN DEFAULT true,
    kiosk_show_timer_bg BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_users (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    role VARCHAR(50) NOT NULL,
    active_domain VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_employees (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    location_id INTEGER REFERENCES qrp_locations(id) ON DELETE SET NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    full_name VARCHAR(255),
    cnp VARCHAR(50),
    national_id VARCHAR(50),
    id_card_series VARCHAR(50),
    birth_date DATE,
    address TEXT,
    phone VARCHAR(100),
    email VARCHAR(255),
    job_title VARCHAR(255),
    pin VARCHAR(20),
    pin_code VARCHAR(20),
    pin_hash VARCHAR(255),
    pin_reset_requested BOOLEAN DEFAULT false,
    avatar_path TEXT,
    id_card_path TEXT,
    contract_start_date DATE,
    work_schedule VARCHAR(100),
    contract_type VARCHAR(32) DEFAULT 'CDI',
    commission_paritaire VARCHAR(32),
    dimona_status VARCHAR(32),
    dimona_reference VARCHAR(120),
    contract_notes TEXT,
    salary NUMERIC(10, 2),
    employee_code VARCHAR(50),
    is_archived BOOLEAN DEFAULT false,
    archived_at TIMESTAMPTZ,
    eval_punctuality INTEGER,
    eval_attendance INTEGER,
    eval_attitude INTEGER,
    eval_performance INTEGER,
    eval_reliability INTEGER,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_employee_documents (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER REFERENCES qrp_employees(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    uploaded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_employee_history (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER REFERENCES qrp_employees(id) ON DELETE CASCADE,
    change_type VARCHAR(100) NOT NULL,
    old_value TEXT,
    new_value TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_job_titles (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_timesheets (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES qrp_employees(id) ON DELETE CASCADE,
    site_id INTEGER,
    action_type VARCHAR(20) NOT NULL,
    gps_lat DECIMAL(10, 8),
    gps_lng DECIMAL(11, 8),
    is_valid_gps BOOLEAN DEFAULT true,
    is_manual BOOLEAN DEFAULT false,
    auto_closed BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_timesheet_audits (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    timesheet_id INTEGER,
    employee_id INTEGER REFERENCES qrp_employees(id) ON DELETE CASCADE,
    modified_by_user_id INTEGER REFERENCES qrp_users(id) ON DELETE SET NULL,
    action_name VARCHAR(50) NOT NULL,
    old_data JSONB,
    new_data JSONB,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_shifts (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES qrp_employees(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    shift_type VARCHAR(50) DEFAULT 'DAY',
    notes TEXT,
    auto_close BOOLEAN DEFAULT false,
    seen_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_leaves (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    employee_id INTEGER REFERENCES qrp_employees(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type VARCHAR(100) NOT NULL,
    reason TEXT,
    status VARCHAR(50) DEFAULT 'PENDING',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_invoices (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    invoice_number VARCHAR(100),
    amount NUMERIC(10, 2),
    currency VARCHAR(10) DEFAULT 'EUR',
    status VARCHAR(50) DEFAULT 'PAID',
    due_date DATE,
    paid_at TIMESTAMPTZ,
    pdf_url TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_assets (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    serial_number VARCHAR(255),
    assigned_to INTEGER REFERENCES qrp_employees(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'AVAILABLE',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_projects (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    budget NUMERIC(12, 2),
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_whatsapp_settings (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER UNIQUE REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    phone_number VARCHAR(100),
    alerts_enabled BOOLEAN DEFAULT false,
    notify_late BOOLEAN DEFAULT true,
    notify_overtime BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_accountant_partners (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(100),
    cui VARCHAR(100),
    city VARCHAR(100),
    referral_code VARCHAR(50) UNIQUE,
    commission_rate NUMERIC(5, 2) DEFAULT 20.0,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_accountant_tenants (
    id SERIAL PRIMARY KEY,
    accountant_id INTEGER REFERENCES qrp_accountant_partners(id) ON DELETE CASCADE,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (accountant_id, tenant_id)
);

CREATE TABLE IF NOT EXISTS qrp_legal_agreements (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE CASCADE,
    agreement_type VARCHAR(100) NOT NULL,
    version VARCHAR(50),
    accepted_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    accepted_by_name VARCHAR(255),
    accepted_by_email VARCHAR(255),
    accepted_by_phone VARCHAR(100),
    company_name VARCHAR(255),
    company_cui VARCHAR(100),
    company_address TEXT,
    signer_ip VARCHAR(100),
    signer_user_agent TEXT,
    agreement_hash VARCHAR(255),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_login_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE SET NULL,
    tenant_name VARCHAR(255),
    user_id INTEGER,
    email VARCHAR(255),
    user_name VARCHAR(255),
    role VARCHAR(50),
    login_type VARCHAR(50),
    ip_address VARCHAR(100),
    user_agent TEXT,
    status VARCHAR(50),
    failure_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_scan_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES qrp_tenants(id) ON DELETE SET NULL,
    tenant_name VARCHAR(255),
    kiosk_id INTEGER,
    location_id INTEGER,
    location_name VARCHAR(255),
    employee_id INTEGER,
    employee_code VARCHAR(50),
    employee_name VARCHAR(255),
    action_type VARCHAR(20),
    status VARCHAR(50),
    failure_reason TEXT,
    ip_address VARCHAR(100),
    user_agent TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS qrp_used_qr_tokens (
    token_key VARCHAR(255) PRIMARY KEY,
    used_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sales_leads (
    id SERIAL PRIMARY KEY,
    campaign_id VARCHAR(100),
    company_name VARCHAR(255) NOT NULL,
    cui VARCHAR(100),
    city VARCHAR(100),
    country VARCHAR(10),
    address TEXT,
    website TEXT,
    email VARCHAR(255),
    phone VARCHAR(100),
    contact_person VARCHAR(255),
    industry VARCHAR(255),
    ai_hook TEXT,
    draft_subject TEXT,
    draft_body TEXT,
    language VARCHAR(20),
    status VARCHAR(50) DEFAULT 'pending_review',
    source VARCHAR(100),
    notes TEXT,
    lat DECIMAL(10, 7),
    lon DECIMAL(10, 7),
    rating NUMERIC(3, 2),
    user_ratings_total INTEGER,
    email_sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sales_settings (
    id SERIAL PRIMARY KEY,
    sender_name VARCHAR(255) DEFAULT 'QR Time',
    sender_email VARCHAR(255) DEFAULT 'contact@qrtime.be',
    sender_phone VARCHAR(100) DEFAULT '+32 2 800 00 00',
    daily_send_limit INTEGER DEFAULT 25,
    default_pitch VARCHAR(100) DEFAULT 'pontaj_digital',
    gemini_api_key TEXT,
    anthropic_api_key TEXT,
    google_places_api_key TEXT,
    brevo_api_key TEXT,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_analytics (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(64),
    visitor_id VARCHAR(64),
    event_type VARCHAR(50),
    page_path VARCHAR(255),
    page_title VARCHAR(255),
    referrer TEXT,
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    device_type VARCHAR(30),
    os VARCHAR(50),
    browser VARCHAR(50),
    screen_res VARCHAR(30),
    ip_address VARCHAR(45),
    country VARCHAR(60),
    city VARCHAR(100),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_timesheet_audits_tenant ON qrp_timesheet_audits(tenant_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_audits_employee ON qrp_timesheet_audits(employee_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_audits_created ON qrp_timesheet_audits(created_at);
CREATE INDEX IF NOT EXISTS idx_login_logs_created ON qrp_login_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_scan_logs_created ON qrp_scan_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_site_analytics_created ON site_analytics(created_at);
