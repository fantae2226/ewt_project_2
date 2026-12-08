import { LoanRequestWithItem } from "@/lib/types";

interface RequestDetailsProps {
    request: LoanRequestWithItem;
}

//shows key details of one loan request. used on the coordinator and depot pages
export function RequestDetails({ request }: RequestDetailsProps){
    return (
        <div>
            <strong>{request.equipment_name}</strong> ({request.tracking_code})<br />
            {request.needed_from} to {request.needed_until}<br />
            {request.requester_name}, {request.department} ({request.requester_email})<br />
            <em>{request.purpose}</em>
        </div>
    )
}