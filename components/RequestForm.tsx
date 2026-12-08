'use client'

import { useState } from "react";
import Link from "next/link";
import { submitRequest } from "@/app/request/actions";
import { Equipment } from "@/lib/types";
import { error } from "console";

interface RequestFormProps {
    equipment: Equipment[];
}

export function RequestForm({ equipment }: RequestFormProps){
    const [equipmentId, setEquipmentId] = useState("");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [department, setDepartment] = useState("");
    const [purpose, setPurpose] = useState("");
    const [neededFrom, setNeededFrom] = useState("");
    const [neededUntil, setNeededUntil] = useState("");
    const [errors, setErrors] = useState<string[]>([]);
    const [trackingCode, setTrackingCode] = useState("");


    async function handleSubmit(e: React.FormEvent){
        e.preventDefault();

        const form_errors: string[] = [];

        // Check all fields filled in
        if(!equipmentId || !name.trim() || !email.trim() || !department.trim() ||
        !purpose.trim() || !neededFrom || !neededUntil){
            form_errors.push("All fields are required.");
        }

        // Check email formatted like proper email
        if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
            form_errors.push("Email address is not valid.");
        }

        // Check if end date is not before start date
        if( (neededFrom && neededUntil) && neededUntil < neededFrom){
            form_errors.push("End date cannot be before the start date.");
        }

        // Check start date is not in the past
        const today = new Date().toLocaleDateString("en-CA");
        if(neededFrom && neededFrom < today){
            form_errors.push("Start date cannot be in the past.");
        }

        // Check if pupose is not too short
        if(purpose.trim() && purpose.trim().length < 5){
            form_errors.push("Purpose must be at least 5 characters.");
        }

        setErrors(form_errors);

        if (form_errors.length == 0){
            const code = await submitRequest({
                equipment_id: Number(equipmentId),
                requester_name: name.trim(),
                requester_email: email.trim(),
                department: department.trim(),
                purpose: purpose.trim(),
                needed_from: neededFrom,
                needed_until: neededUntil
            });

            setTrackingCode(code);
            setEquipmentId("");
            setName("");
            setEmail("");
            setDepartment("");
            setPurpose("");
            setNeededFrom("");
            setNeededUntil("");
        }
    }

    let validationErrors = null;
    if(errors.length > 0){
        validationErrors = (
            <ul>
                {errors.map( error => 
                    <li key={error}>
                        {error}
                    </li>
                )}
            </ul>
        )
    }

    let confirmation = null;
    if(trackingCode){
        confirmation = (
            <p>
                Request Submitted! Your tracking code is <strong>{trackingCode}</strong>. 
                Save it to <Link href={`/status/${trackingCode}`}>check your request status</Link>.
            </p>
        )
    }

    return (
        <div>
            {confirmation}
            <form onSubmit={handleSubmit}>
                <label htmlFor="equipment">Item:</label> &nbsp;
                <select id="equipment" value={equipmentId}
                        onChange={ (e) => setEquipmentId(e.target.value) }>
                <option value="">-- Select an item --</option>
                {equipment.map( item =>
                    <option key={item.id} value={item.id}>{item.name}</option>
                )}
                </select> <br /> <br />

                <label htmlFor="name">Your name:</label> &nbsp;
                <input id="name" type="text" value={name}
                    onChange={ (e) => setName(e.target.value) } /> <br /> <br />

                <label htmlFor="email">Email:</label> &nbsp;
                <input id="email" type="text" value={email}
                    onChange={ (e) => setEmail(e.target.value) } /> <br /> <br />

                <label htmlFor="department">Department:</label> &nbsp;
                <input id="department" type="text" value={department}
                    onChange={ (e) => setDepartment(e.target.value) } /> <br /> <br />

                <label htmlFor="purpose">Purpose / event:</label> &nbsp;
                <input id="purpose" type="text" value={purpose}
                    onChange={ (e) => setPurpose(e.target.value) } /> <br /> <br />

                <label htmlFor="needed_from">Needed from:</label> &nbsp;
                <input id="needed_from" type="date" value={neededFrom}
                    onChange={ (e) => setNeededFrom(e.target.value) } /> <br /> <br />

                <label htmlFor="needed_until">Needed until:</label> &nbsp;
                <input id="needed_until" type="date" value={neededUntil}
                    onChange={ (e) => setNeededUntil(e.target.value) } /> <br /> <br />

                <input type="submit" value="Submit Request" />
            </form>
            {validationErrors}
        </div>
    );

}