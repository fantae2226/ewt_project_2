'use client'

import { useState } from "react";
import Link from "next/link";
import { submitRequest } from "@/app/request/actions";
import { Equipment } from "@/lib/types";

interface RequestFormProps {
    equipment: Equipment[];
}

export function RequestForm({ equipment }: RequestFormProps){
    
}