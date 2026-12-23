# Settings

Open **Settings** in the top navigation to see four tabs. For your first task, add an account, create a profile for it and register a sandbox template. Configure a service if the agent needs access to an external system.

These settings apply to the entire installation. [Restrict web access](../operations/sso.md#template-writes) to trusted operators.

The template, profile and account lists show only active records by default. To find a disabled record, select **All** in the activity filter and enter part of its name.

## LLM accounts {#accounts}

Select **Add account** and [configure authentication](../configuration/authentication.md). The card shows the name, harness, authentication mode, status and linked profiles. Open it to rename the account, update credentials, enable, disable or delete the account.

Before disabling an account, check the linked profiles. They all use the same identity to access the model and share its quotas.

The large percentage in each [quota window](../operations/monitoring.md#quota-windows) shows how much remains. If usage exceeds 100%, the card also shows the usage percentage. Check the reset time for each window and the [freshness indicator](../operations/monitoring.md#quota-states) in the corner of the card. Opening the page leaves paused sandboxes asleep. The [session budget](../configuration/limits.md) is independent of account quotas.

## Profiles {#profiles}

The table lists the account, model, description and status for each profile. Select the profile name to [change the model or instructions](../configuration/profiles.md). The account name in the same row opens its settings.

If an active profile shows **Account inactive**, it cannot start new sessions. Enable the account or select another account with the same harness in the profile.

## Templates {#templates}

Find the agent environment by name and tag. If the template is missing, [register it from AgentBox](../configuration/templates.md#register). Open a record to [edit its description or activity](../configuration/templates.md#manage).

## Services {#services}

Choose the number of services **Per page** and use **Back** and **Next** to browse the list. Search covers all pages. To search for non-ASCII characters, use UTF-8 for both the PostgreSQL database and the core connection. Otherwise the API returns 422 for these searches.

Find a service by name, code or description. The table shows the credential delivery method and broker authentication type. Open a row to check the [service endpoint and environment variables](../configuration/secrets.md#services).

For a multiline key, paste the entire value into **Secret**. The form confirms the paste and hides the value. Select **Clear** to enter it again before saving. To [rotate a saved key](../configuration/secrets.md#changes), select **Replace** next to its field.

To check the settings the agent received, open the [session details](sessions.md#configuration).
