using System;
using System.Collections.Generic;
using System.Web.UI;

// AIM: Assign English alphabet to a DropDownList using ASCII values.
// OUTPUT: A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
// Reference: http://www.ascii.cl/
public partial class Yogyata_Forms_Dropdownlist : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!IsPostBack)
        {
            // List<string> instead of the old non-generic ArrayList --
            // same result, type-safe, no boxing.
            List<string> asciiLetters = new List<string>();
            for (int i = 65; i <= 90; i++)
            {
                // Adding the letter dynamically from its ASCII code.
                asciiLetters.Add(((char)i).ToString());
            }
            ddlAsciiValues.DataSource = asciiLetters;
            ddlAsciiValues.DataBind();
        }
    }
}
