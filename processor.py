def transform_and_write_data(filename, output_filename):
    """
    Reads data from a CSV file, transforms it into the desired format, and writes it to a new CSV file,
    handling commas within values enclosed in double quotes (").

    Args:
        filename: The path to the CSV file containing the data.
        output_filename: The path to the output CSV file.
    """
    # Read all lines from the file
    with open(filename, 'r') as f:
        data_lines = f.readlines()

    country_names = []  # Initialize an empty list to store country names
    for line in data_lines:
        # Extract country names from the current line
        country_names.extend([item for item in line.strip().split(",")[1::2]])  # Extract even-indexed elements

    # Skip the header row (optional, if you want to keep it for reference)
    # data_lines = data_lines[1:]

    # Initialize empty list to store transformed data
    transformed_data = []

    # Iterate through data rows starting from the second row (assuming data starts from the second row)
    for i, row in enumerate(data_lines[1:]):
        # Split the row by commas, considering quoted values
        row_data = []
        current_value = ""
        in_quote = False
        for element in row.strip().split(","):
            if element.startswith('"') and not element.endswith('"'):
                in_quote = True
                current_value += element[1:]  # Remove leading quote
            elif element.endswith('"') and in_quote:
                in_quote = False
                current_value += element[:-1]  # Remove trailing quote
                row_data.append(current_value)
                current_value = ""
            else:
                if in_quote:
                    current_value += element
                else:
                    row_data.append(element)
        if current_value:  # Append the last element if not empty (handles unclosed quotes)
            row_data.append(current_value)

        # Extract week (assuming it's in the first data column)
        week = row_data[0]

        # Iterate through data points (excluding week)
        for j in range(1, len(row_data), 2):
            # Assign country based on index (using country_names list)
            country = country_names[j // 2]

            # Extract death and rate values (assuming odd-indexed elements are values)
            death = ''
            if j < len(row_data):
                death = row_data[j] if row_data[j] else 'null'  # Handle potential missing value

            # Extract rate value (assuming two elements after country)
            rate = ''
            if j + 1 < len(row_data):
                rate = row_data[j + 1] if row_data[j + 1] else 'null'  # Handle potential missing value

            # Add week, death, and rate to the transformed data
            data_dict = {}
            data_dict['Country'] = country
            data_dict['Week'] = week
            data_dict['Death'] = death
            data_dict['Rate'] = rate
            transformed_data.append(data_dict)

    # Open the output file for writing in append mode
    with open(output_filename, 'w', newline='') as f:
        # Write the header row (optional, if you want to exclude the header from the output)
        # f.write("Country,Week,Death,Rate\n")

        # Write the transformed data for each row
        # This part has bug: repeatitive attribute and
        # 'Country' attribute shown as 'Australia' (which is the first country shown)
        for row in transformed_data:
            country = row['Country']
            week = row['Week']
            death = row['Death']
            rate = row['Rate']
            f.write(f"{country},{week},{death},{rate}\n")


if __name__ == "__main__":
    filename = "sample.csv"
    output_filename = "place.csv"
    transform_and_write_data(filename, output_filename)
