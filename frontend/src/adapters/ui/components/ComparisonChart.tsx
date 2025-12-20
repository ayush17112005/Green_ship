import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';
import { FUELEU_TARGET_2025 } from '../../../shared/constants';

interface ComparisonChartProps {
  data: Array<{
    routeId: string;
    ghgIntensity: number;
    isBaseline: boolean;
  }>;
}

export default function ComparisonChart({ data }: ComparisonChartProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">GHG Intensity Comparison</h3>
      
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="routeId" />
          <YAxis label={{ value: 'gCO₂e/MJ', angle:  -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          
          {/* Target line */}
          <ReferenceLine 
            y={FUELEU_TARGET_2025} 
            label="FuelEU Target (89.34)" 
            stroke="red" 
            strokeDasharray="3 3" 
          />
          
          <Bar dataKey="ghgIntensity" name="GHG Intensity">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.isBaseline ? '#3b82f6' : '#60a5fa'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}