<#
.SYNOPSIS
    Export SharePoint list data as JSON for use with the HBWP Template Builder.

.DESCRIPTION
    Connects to a SharePoint Online site, reads items from a list using a
    specific view, and writes a JSON file in the same shape the HBWP web part
    passes to Handlebars templates:

        {
          "items": [ ... ],       ← list items rendered through the view
          "user":  { ... },       ← current user profile stub
          "wpId":  "local-preview"
        }

    The JSON file can be loaded directly into the Template Builder.

.PARAMETER SiteUrl
    Full URL of the SharePoint site (e.g. https://contoso.sharepoint.com/sites/hr)

.PARAMETER ListName
    Display name of the list or library.

.PARAMETER ViewName
    Display name of the view to apply. Determines which columns and filters are used.

.PARAMETER OutFile
    Path for the output JSON file.  Defaults to .\<ListName>.json

.PARAMETER MaxItems
    Maximum number of items to export.  Default 500.

.EXAMPLE
    .\Export-ListData.ps1 -SiteUrl "https://contoso.sharepoint.com/sites/hr" `
                          -ListName "Announcements" `
                          -ViewName "All Items"

.NOTES
    Requires PnP.PowerShell module.  Install with:
        Install-Module PnP.PowerShell -Scope CurrentUser
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string]$SiteUrl,

    [Parameter(Mandatory)]
    [string]$ListName,

    [Parameter(Mandatory)]
    [string]$ViewName,

    [Parameter()]
    [string]$OutFile,

    [Parameter()]
    [int]$MaxItems = 500
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# ── Check for PnP.PowerShell ─────────────────
if (-not (Get-Module -ListAvailable -Name PnP.PowerShell)) {
    Write-Error "PnP.PowerShell module is required. Install it with:`n  Install-Module PnP.PowerShell -Scope CurrentUser"
    return
}

# ── Connect ───────────────────────────────────
Write-Host "Connecting to $SiteUrl ..." -ForegroundColor Cyan
Connect-PnPOnline -Url $SiteUrl -Interactive

# ── Resolve the view ──────────────────────────
Write-Host "Looking up view '$ViewName' on list '$ListName' ..." -ForegroundColor Cyan
$view = Get-PnPView -List $ListName -Identity $ViewName -ErrorAction Stop

# Get the view fields (columns to include)
$viewFields = $view.ViewFields

# ── Fetch items via the view's CAML query ─────
Write-Host "Fetching up to $MaxItems items ..." -ForegroundColor Cyan

$camlQuery = "<View><Query>$($view.ViewQuery)</Query><RowLimit>$MaxItems</RowLimit></View>"

$rawItems = Get-PnPListItem -List $ListName -Query $camlQuery -PageSize $MaxItems

# ── Build clean item objects ──────────────────
$items = [System.Collections.ArrayList]::new()

foreach ($raw in $rawItems) {
    $obj = [ordered]@{
        Id = $raw.Id
    }

    foreach ($field in $viewFields) {
        $val = $raw.FieldValues[$field]

        # Expand lookup / user fields to {Id, Title, EMail} shape
        if ($val -is [Microsoft.SharePoint.Client.FieldLookupValue]) {
            $obj[$field] = [ordered]@{
                Id    = $val.LookupId
                Title = $val.LookupValue
            }
        }
        elseif ($val -is [Microsoft.SharePoint.Client.FieldUserValue]) {
            $obj[$field] = [ordered]@{
                Id    = $val.LookupId
                Title = $val.LookupValue
                EMail = $val.Email
            }
        }
        elseif ($val -is [Microsoft.SharePoint.Client.FieldUrlValue]) {
            $obj[$field] = [ordered]@{
                Url         = $val.Url
                Description = $val.Description
            }
        }
        elseif ($val -is [System.Collections.Generic.List[Microsoft.SharePoint.Client.FieldLookupValue]] -or
                $val -is [Microsoft.SharePoint.Client.FieldLookupValue[]]) {
            # Multi-value lookup / user columns
            $obj[$field] = @(
                $val | ForEach-Object {
                    [ordered]@{
                        Id    = $_.LookupId
                        Title = $_.LookupValue
                    }
                }
            )
        }
        elseif ($val -is [Microsoft.SharePoint.Client.FieldTaxonomyValue]) {
            $obj[$field] = [ordered]@{
                TermGuid = $val.TermGuid
                Label    = $val.Label
            }
        }
        elseif ($null -ne $val) {
            $obj[$field] = $val
        }
        else {
            $obj[$field] = $null
        }
    }

    [void]$items.Add($obj)
}

Write-Host "  → $($items.Count) item(s) retrieved." -ForegroundColor Green

# ── Build user stub from current connection ───
try {
    $me = Get-PnPProperty -ClientObject (Get-PnPWeb) -Property CurrentUser
    $userStub = [ordered]@{
        id              = $me.Id
        loginName       = $me.LoginName
        email           = $me.Email
        displayName     = $me.Title
        title           = $me.Title
        department      = ""
        jobTitle        = ""
        phone           = ""
        mobile          = ""
        office          = ""
        pictureUrl      = ""
        firstName       = ""
        lastName         = ""
        userPrincipalName = $me.UserPrincipalName
    }
}
catch {
    Write-Warning "Could not retrieve current user profile. Using placeholder."
    $userStub = [ordered]@{
        id              = 0
        loginName       = ""
        email           = ""
        displayName     = "Template Builder User"
        title           = ""
        department      = ""
        jobTitle        = ""
        phone           = ""
        mobile          = ""
        office          = ""
        pictureUrl      = ""
        firstName       = ""
        lastName         = ""
        userPrincipalName = ""
    }
}

# ── Assemble final JSON ──────────────────────
$output = [ordered]@{
    items = $items.ToArray()
    user  = $userStub
    wpId  = "local-preview"
}

# ── Write file ────────────────────────────────
if (-not $OutFile) {
    $safeName = ($ListName -replace '[^\w\-]', '_')
    $OutFile = Join-Path (Get-Location) "$safeName.json"
}

$json = $output | ConvertTo-Json -Depth 10 -Compress:$false
$json | Out-File -FilePath $OutFile -Encoding utf8 -Force

Write-Host "`nExported to: $OutFile" -ForegroundColor Green
Write-Host "  Items : $($items.Count)" -ForegroundColor Gray
Write-Host "  Fields: $($viewFields -join ', ')" -ForegroundColor Gray
Write-Host "`nLoad this file in the HBWP Template Builder with 'Load JSON'." -ForegroundColor Cyan
