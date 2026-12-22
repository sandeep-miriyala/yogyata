using System;
using System.IO;
using System.Web.UI;

public partial class Yogyata_Forms_TeluguMessageForm : System.Web.UI.Page
{
    protected void Page_Load(object sender, EventArgs e)
    {
        if (!Page.IsPostBack)
        {
            LblMessage.Text = "";
        }
    }

    protected void BttnSubmit_Click(object sender, EventArgs e)
    {
        try
        {
            SaveMessage();
            ResetControls();
        }
        catch (Exception ex)
        {
            LblMessage.Text = "Error saving message: " + ex.Message;
        }
    }

    protected void SaveMessage()
    {
        try
        {
            // Reuses the project's existing ~/Uploads folder (see
            // Uploads/data.txt) rather than a new, differently cased
            // "upload" folder, so everything writes to the same place.
            using (StreamWriter w = new StreamWriter(Server.MapPath("~/Uploads/data.txt"), true))
            {
                w.WriteLine(txtMessage.Text);
                int length = txtMessage.Text.Length;
                w.WriteLine(length);
            }
            LblMessage.Text = "థాంక్స్....(Thanks)";
        }
        catch (Exception ex)
        {
            LblMessage.Text = "Error writing file: " + ex.Message;
        }
    }

    protected void ResetControls()
    {
        txtMessage.Text = "";
    }
}
