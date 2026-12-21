# FIELDLOG — Entity Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1"
    PROFILES ||--o| ATHLETE_PROFILES : "has"
    ATHLETE_PROFILES ||--o{ ATHLETE_SPORTS : "plays"
    SPORTS ||--o{ ATHLETE_SPORTS : "categorizes"
    ATHLETE_PROFILES ||--o{ ACHIEVEMENTS : "earns"
    SPORTS ||--o{ ACHIEVEMENTS : "optional"
    ATHLETE_PROFILES ||--o{ MEDIA : "uploads"
    PROFILES ||--o{ SHORTLISTS : "staff saves"
    ATHLETE_PROFILES ||--o{ SHORTLISTS : "shortlisted"
    PROFILES ||--o{ INVITATIONS : "sends"
    ATHLETE_PROFILES ||--o{ INVITATIONS : "receives"
    PROFILES ||--o{ STAFF_INVITATIONS : "admin issues"
    PROFILES ||--o{ ADMIN_AUDIT_LOGS : "records"
    PROFILES ||--o{ WEBSITE_INQUIRIES : "assigned to"
```
