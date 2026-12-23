-- =====================================
--STEP 1
-- =====================================

-- =====================================
-- 1. CREATE REQUEST CATEGORY TABLE
-- =====================================

CREATE TABLE RequestCategory
(
    CategoryId INT IDENTITY(1,1) NOT NULL,
    CategoryName NVARCHAR(100) NOT NULL,
    IsActive BIT NOT NULL
        CONSTRAINT DF_RequestCategory_IsActive DEFAULT (1),

    CONSTRAINT PK_RequestCategory PRIMARY KEY (CategoryId),
    CONSTRAINT UQ_RequestCategory_Name UNIQUE (CategoryName)
);
GO


-- =====================================
-- 2. INSERT REQUEST CATEGORIES
-- =====================================

INSERT INTO RequestCategory (CategoryName)
VALUES
    ('Access and permissions'),
    ('Software'),
    ('Hardware'),
    ('Workplace services');
GO

--
SELECT * FROM RequestCategory;
GO
--


-- =====================================
-- STEP 2
-- =====================================

-- =====================================
-- 4. CREATE SERVICE REQUEST TABLE
-- =====================================

CREATE TABLE ServiceRequest
(
    RequestId BIGINT IDENTITY(1,1) NOT NULL,

    RequestTitle NVARCHAR(200) NOT NULL,

    RequestDescription NVARCHAR(2000) NOT NULL,

    CategoryId INT NOT NULL,

    AssetTag NVARCHAR(50) NULL,

    PriorityCode VARCHAR(20) NOT NULL,

    StatusCode VARCHAR(30) NOT NULL,

    RequesterUserId NVARCHAR(100) NOT NULL,

    CreatedUtc DATETIME2(0) NOT NULL
        CONSTRAINT DF_ServiceRequest_CreatedUtc
        DEFAULT SYSUTCDATETIME(),

    RowVersion ROWVERSION NOT NULL,

    CONSTRAINT PK_ServiceRequest
        PRIMARY KEY (RequestId),

    CONSTRAINT FK_ServiceRequest_Category
        FOREIGN KEY (CategoryId)
        REFERENCES RequestCategory(CategoryId),

    CONSTRAINT CK_ServiceRequest_Priority
        CHECK (PriorityCode IN ('LOW', 'NORMAL', 'HIGH'))
);
GO


--
SELECT * FROM ServiceRequest;
--



-- =====================================
-- (TEST) TEST THE FOREIGN KEY
-- =====================================

INSERT INTO ServiceRequest
(
    RequestTitle,
    RequestDescription,
    CategoryId,
    AssetTag,
    PriorityCode,
    StatusCode,
    RequesterUserId
)
VALUES
(
    'VPN access request',
    'Need VPN access for a new project.',
    1,
    NULL,
    'NORMAL',
    'SUBMITTED',
    'USER001'
);
-- it works

INSERT INTO ServiceRequest
(
    RequestTitle,
    RequestDescription,
    CategoryId,
    AssetTag,
    PriorityCode,
    StatusCode,
    RequesterUserId
)
VALUES
(
    'Laptop replacement',
    'My laptop is not functioning properly.',
    99,
    'LAP-001',
    'HIGH',
    'SUBMITTED',
    'USER002'
);

--it wont work, because Category ID 99 does not exist.


-- =====================================
-- STEP 3
-- =====================================

-- =====================================
-- 5. CREATE REQUEST COMMENT TABLE
-- =====================================

CREATE TABLE RequestComment
(
    CommentId BIGINT IDENTITY(1,1) NOT NULL,

    RequestId BIGINT NOT NULL,

    CommentText NVARCHAR(1000) NOT NULL,

    CommentedByUserId NVARCHAR(100) NOT NULL,

    CreatedUtc DATETIME2(0) NOT NULL
        CONSTRAINT DF_RequestComment_CreatedUtc
        DEFAULT SYSUTCDATETIME(),

    CONSTRAINT PK_RequestComment
        PRIMARY KEY (CommentId),

    CONSTRAINT FK_RequestComment_ServiceRequest
        FOREIGN KEY (RequestId)
        REFERENCES ServiceRequest(RequestId)
);
GO


--
SELECT * FROM dbo.RequestComment;
--


-- =====================================
-- 6. CREATE REQUEST AUDIT TABLE
-- =====================================

CREATE TABLE RequestAudit
(
    RequestAuditId BIGINT IDENTITY(1,1) NOT NULL,
    RequestId BIGINT NOT NULL,
    ActorUserId NVARCHAR(100) NOT NULL,
    ActionCode VARCHAR(30) NOT NULL,
    FromStatusCode VARCHAR(30) NULL,
    ToStatusCode VARCHAR(30) NOT NULL,
    ChangedUtc DATETIME2(0) NOT NULL
        DEFAULT SYSUTCDATETIME(),

    CONSTRAINT PK_RequestAudit
        PRIMARY KEY (RequestAuditId),

    CONSTRAINT FK_RequestAudit_ServiceRequest
        FOREIGN KEY (RequestId)
        REFERENCES ServiceRequest(RequestId)
);
GO

--
SELECT * FROM dbo.RequestAudit;
--


-- =====================================
-- Check the tables
-- =====================================

USE Claysys;
GO

SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;


SELECT
    fk.name AS ForeignKeyName,
    OBJECT_NAME(fk.parent_object_id) AS ChildTable,
    COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS ChildColumn,
    OBJECT_NAME(fk.referenced_object_id) AS ParentTable,
    COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS ParentColumn
FROM sys.foreign_keys fk
INNER JOIN sys.foreign_key_columns fkc
    ON fk.object_id = fkc.constraint_object_id;



-- =====================================
-- Insert a comment
-- =====================================

SELECT
    RequestId,
    RequestTitle,
    StatusCode
FROM ServiceRequest;


INSERT INTO RequestComment
(
    RequestId,
    CommentText,
    CommentedByUserId
)
VALUES
(
    1,
    'Please provide the project name for VPN access.',
    'MANAGER001'
);



SELECT
    ServiceRequest.RequestId,
    ServiceRequest.RequestTitle,
    RequestComment.CommentId,
    RequestComment.CommentText,
    RequestComment.CommentedByUserId,
    RequestComment.CreatedUtc
FROM ServiceRequest
INNER JOIN RequestComment
    ON ServiceRequest.RequestId = RequestComment.RequestId;


-- =====================================
-- Insert a Audit record
-- =====================================

INSERT INTO RequestAudit
(
    RequestId,
    ActorUserId,
    ActionCode,
    FromStatusCode,
    ToStatusCode
)
VALUES
(
    1,
    'MANAGER001',
    'APPROVED',
    'SUBMITTED',
    'APPROVED'
);


SELECT
    ServiceRequest.RequestId,
    ServiceRequest.RequestTitle,
    RequestAudit.ActorUserId,
    RequestAudit.ActionCode,
    RequestAudit.FromStatusCode,
    RequestAudit.ToStatusCode,
    RequestAudit.ChangedUtc
FROM ServiceRequest
INNER JOIN RequestAudit
    ON ServiceRequest.RequestId = RequestAudit.RequestId;




--
SELECT *
FROM ServiceRequest
ORDER BY RequestId DESC;
--