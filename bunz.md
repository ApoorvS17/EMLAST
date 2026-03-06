On the event management page we need to add the Create Event button, we had this before but I cannot see that now on the page.
Create event page would be accessible to super admin only
On landing the create event page, show past created events, Just the tile no further details. On the tile show action for edit.
On click of Create event button or/ edit action from event tile, this popup can come. It can either be a popup or page based on the total field required.
Sequence of fields to be a. Event Name
b. Description
c. Start Date
d. End Date
e. Start Time
f. End Time
g. Location
h. Location link (google Maps)
i. Event Manager: Here super admin would be able to add event manager for this event. This event would only be visible to event manager selected in the creation/edit of event. Event manager can be MSIL user only
In the Add Attendee section, when I select the Attendee type = MSIL, the vertical/host vertical should auto populate. Dont just say Auto populate there, make it auto pick the person's Verticle.
In the Send Invitation module on top of the two filters mention:
Invitation Status and Registration Status like a heading above the filters.
Beside the Attendee list add columns for all the column.
In the Registraiton Approval, add filters to all the columns
In Safety Guideline
The Add buttons for DOs and DONTs is not working. When I add the DOs and DONTs I get the error: Failed to add guideline.
{content: "Please arrive on time", isDos: true}
content
:
"Please arrive on time"
isDos
:
true
Also add a small cross on the added guidelines to remove them.
Also add the functionality in the FE to drag the added guideloines up and down to change their sequence.
