import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

function xml(value) { return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'); }

/** No invented deployment origin, tokens, provider registration or secret IDs. */
export function officeManifests(input) {
  const origin = new URL(input);
  if (origin.protocol !== 'https:' || origin.username || origin.password || origin.pathname !== '/' || origin.search || origin.hash) throw new Error('Supply the exact HTTPS application origin, with no path, credentials, query or fragment.');
  const base = xml(origin.origin);
  const ids = { excel: 'fb35b234-2638-438e-9ca7-2413c6271eef', word: '15df8717-41b2-4388-a38a-b2a1803cd363', outlook: '13ac3da9-a847-47cd-9c54-ff32ad6c4e07' };
  function common(host) {
    return `<Id>${ids[host]}</Id><Version>1.0.0.0</Version><ProviderName>Cyrenza</ProviderName><DefaultLocale>en-US</DefaultLocale><DisplayName DefaultValue="Cyrenza Assistant"/><Description DefaultValue="Work with the same Cyrenza Assistant using the current ${host === 'outlook' ? 'message' : 'selection'}."/><IconUrl DefaultValue="${base}/office/icon-32.png"/><HighResolutionIconUrl DefaultValue="${base}/office/icon-64.png"/><SupportUrl DefaultValue="${base}/native"/><AppDomains><AppDomain>${base}</AppDomain></AppDomains>`;
  }
  const declaration = '<?xml version="1.0" encoding="UTF-8"?>\n';
  /** @type {Record<string, string>} */
  const manifests = {};
  for (const [host, name, set, version] of [['excel', 'Workbook', 'ExcelApi', '1.9'], ['word', 'Document', 'WordApi', '1.3']]) {
    manifests[`${host}.xml`] = `${declaration}<OfficeApp xmlns="http://schemas.microsoft.com/office/appforoffice/1.1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:type="TaskPaneApp">${common(host)}<Hosts><Host Name="${name}"/></Hosts><Requirements><Sets DefaultMinVersion="${version}"><Set Name="${set}" MinVersion="${version}"/></Sets></Requirements><DefaultSettings><SourceLocation DefaultValue="${base}/native"/></DefaultSettings><Permissions>ReadWriteDocument</Permissions></OfficeApp>\n`;
  }
  const resources = `<Resources><bt:Images>${[16, 32, 80].map(size => `<bt:Image id="Icon.${size}" DefaultValue="${base}/office/icon-${size}.png"/>`).join('')}</bt:Images><bt:Urls><bt:Url id="Pane.Url" DefaultValue="${base}/native"/></bt:Urls><bt:ShortStrings><bt:String id="Group.Label" DefaultValue="Cyrenza"/><bt:String id="Button.Label" DefaultValue="Cyrenza Assistant"/></bt:ShortStrings><bt:LongStrings><bt:String id="Button.Description" DefaultValue="Work with Cyrenza on this message."/></bt:LongStrings></Resources>`;
  function outlookHost(pinned) {
    return `<Hosts><Host xsi:type="MailHost"><DesktopFormFactor><FunctionFile resid="Pane.Url"/><ExtensionPoint xsi:type="MessageReadCommandSurface"><OfficeTab id="TabDefault"><Group id="Cyrenza.Group"><Label resid="Group.Label"/><Control xsi:type="Button" id="Cyrenza.Open"><Label resid="Button.Label"/><Supertip><Title resid="Button.Label"/><Description resid="Button.Description"/></Supertip><Icon>${[16, 32, 80].map(size => `<bt:Image size="${size}" resid="Icon.${size}"/>`).join('')}</Icon><Action xsi:type="ShowTaskpane"><SourceLocation resid="Pane.Url"/>${pinned ? '<SupportsPinning>true</SupportsPinning>' : ''}</Action></Control></Group></OfficeTab></ExtensionPoint></DesktopFormFactor></Host></Hosts>`;
  }
  const requirements = '<Requirements><bt:Sets DefaultMinVersion="1.5"><bt:Set Name="Mailbox"/></bt:Sets></Requirements>';
  const overrides = `<VersionOverrides xmlns="http://schemas.microsoft.com/office/mailappversionoverrides" xsi:type="VersionOverridesV1_0">${requirements}${outlookHost(false)}${resources}<VersionOverrides xmlns="http://schemas.microsoft.com/office/mailappversionoverrides/1.1" xsi:type="VersionOverridesV1_1">${requirements}${outlookHost(true)}${resources}</VersionOverrides></VersionOverrides>`;
  manifests['outlook.xml'] = `${declaration}<OfficeApp xmlns="http://schemas.microsoft.com/office/appforoffice/1.1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:bt="http://schemas.microsoft.com/office/officeappbasictypes/1.0" xsi:type="MailApp">${common('outlook')}<Hosts><Host Name="Mailbox"/></Hosts><Requirements><Sets DefaultMinVersion="1.5"><Set Name="Mailbox"/></Sets></Requirements><FormSettings><Form xsi:type="ItemRead"><DesktopSettings><SourceLocation DefaultValue="${base}/native"/><RequestedHeight>450</RequestedHeight></DesktopSettings></Form></FormSettings><Permissions>ReadItem</Permissions><Rule xsi:type="ItemIs" ItemType="Message" FormType="Read"/><DisableEntityHighlighting>false</DisableEntityHighlighting>${overrides}</OfficeApp>\n`;
  return manifests;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [origin, output] = process.argv.slice(2);
  if (!origin || !output) throw new Error('Usage: node scripts/office-manifests.mjs https://YOUR-APP-ORIGIN /absolute/output/directory');
  const manifests = officeManifests(origin);
  await mkdir(output, { recursive: true });
  for (const [name, source] of Object.entries(manifests)) {
    // Do not overwrite an existing deployment manifest silently.
    await writeFile(resolve(output, name), source, { flag: 'wx' });
  }
  process.stdout.write(`Created ${Object.keys(manifests).join(', ')} in ${resolve(output)}\n`);
}
