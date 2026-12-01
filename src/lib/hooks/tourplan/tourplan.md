-- Check for Agent Information

```xml
<?xml version="1.0"?>
    <!DOCTYPE Request SYSTEM "hostConnect504_004.dtd">
    <Request>
        <AgentInfoRequest>
            <AgentID>{TOURPLAN_USER}</AgentID>
            <Password>{TOURPLAN_PASS}</Password>
            <ReturnAccountInfo>Y</ReturnAccountInfo>
        </AgentInfoRequest>
    </Request>
```

-- List a Booking

```xml
<?xml version="1.0"?>
<!DOCTYPE Request SYSTEM "hostConnect_5_04_004.dtd">

<Request>
  <GetBookingRequest>
    <AgentID>AVWBRC</AgentID>
    <Password>123456</Password>
    <Ref>BKFI100202</Ref>
    <ReturnRoomConfigs>Y</ReturnRoomConfigs>
    <ReturnAccountInfo>Y</ReturnAccountInfo>
  </GetBookingRequest>
</Request>
```

-- Create a booking

```xml
<?xml version="1.0"?>
    <!DOCTYPE Request SYSTEM "hostConnect504_004.dtd">
    <Request>
        <AddServiceRequest>
            <AgentID>{TOURPLAN_USER}</AgentID>
            <Password>{TOURPLAN_PASS}</Password>

            <NewBookingInfo>
                <Name>${personal.surname}, ${personal.name}</Name>
                <QB>B</QB>
            </NewBookingInfo>

            <Opt>${rental.code}</Opt>
            <LocationCode>${rental.trip_loc_departure.Code}</LocationCode>
            <RateId>Default</RateId>
            <DateFrom>${rental.start_date}</DateFrom>
            <Currency>USD</Currency>

            <RoomConfigs>
                <RoomConfig>
                <Adults>1</Adults>
                    <PaxList>
                        <PaxDetails>
                            <Title>${personal.salutation ? personal.salutation : ''}</Title>
                            <Forename>${personal.name}</Forename>
                            <Surname>${personal.surname}</Surname>
                            <DateOfBirth>${personal.birthdate}</DateOfBirth>
                            <PaxType>A</PaxType>
                            <Nationality>${personal.nationality}</Nationality>
                            <PaxText1></PaxText1>
                            <PaxText2></PaxText2>
                            <PaxText3></PaxText3>
                            <PaxText4></PaxText4>
                            <PaxText5>${personal.phone}</PaxText5>
                            <PaxText6>${personal.email}</PaxText6>
                            <PaxText7>${personal.country}</PaxText7>
                            <PaxText8>${personal.address}, ${personal.zipcode}, ${personal.city}</PaxText8>
                            <PaxText9>${personal.flight ? personal.flight : ''}</PaxText9>
                            <PaxText10>${personal.message ? personal.message : ''}</PaxText10>
                        </PaxDetails>
                    </PaxList>
                </RoomConfig>
            </RoomConfigs>

            <ExtraQuantities>
                <ExtraQuantityItem>
                    <SequenceNumber>{number}</SequenceNumber>
                    <ExtraQuantity>{amount}</ExtraQuantity>
                </ExtraQuantityItem>
            </ExtraQuantities>

            <SCUqty>${rental.trip_length}</SCUqty>
            <Consult>Rent-a-car-cuba.com</Consult>
            <Email>${personal.email}</Email>

            <puRemark>${rental.trip_loc_departure.Name}</puRemark>
            <puTime>${rental.start_hour.replace(":", "")}</puTime>
            <doRemark>${rental.trip_loc_return.Name}</doRemark>
            <doTime>${rental.end_hour.replace(":", "")}</doTime>

        </AddServiceRequest>
    </Request>
```
